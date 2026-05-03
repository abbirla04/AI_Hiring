"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCandidateId } from "@/lib/candidateAuth";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const MAX_QUESTIONS = 5;
const MAX_REPEATS_PER_QUESTION = 2;
const MAX_RECORDING_SECONDS = 45;
const JOB_ROLE = "Software Engineer";

type QuestionResponse = {
  question: string;
};

type Evaluation = {
  score: number;
  communication: number;
  technicalKnowledge: number;
  confidence: number;
  feedback: string;
};

export default function CandidateInterviewSessionPage() {
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const questionAudioRef = useRef<HTMLAudioElement | null>(null);
  const questionAudioUrlRef = useRef<string | null>(null);
  const speakingTimeoutRef = useRef<number | null>(null);
  const discardNextRecordingRef = useRef<boolean>(false);
  const suppressAutoSpeakOnceRef = useRef<boolean>(false);
  const [question, setQuestion] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [questionIndex, setQuestionIndex] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [saveError, setSaveError] = useState<string>("");
  const [savedQuestionIndex, setSavedQuestionIndex] = useState<number | null>(null);
  const [mediaPermission, setMediaPermission] = useState<
    "unknown" | "prompt" | "granted" | "denied"
  >("unknown");
  const [isRequestingMedia, setIsRequestingMedia] = useState<boolean>(false);
  const [repeatCount, setRepeatCount] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [interviewCompleted, setInterviewCompleted] = useState<boolean>(false);
  const [evaluationsByQuestion, setEvaluationsByQuestion] = useState<Record<number, Evaluation>>({});
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [shouldAutoStartRecording, setShouldAutoStartRecording] = useState<boolean>(false);
  const [hasAcceptedInstructions, setHasAcceptedInstructions] = useState<boolean>(false);
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  const recordedVideoUrl = useMemo(() => {
    if (!videoBlob) return null;
    return URL.createObjectURL(videoBlob);
  }, [videoBlob]);
  const progress = Math.min(100, Math.round((questionIndex / MAX_QUESTIONS) * 100));
  const finalEvaluations = useMemo(() => Object.values(evaluationsByQuestion), [evaluationsByQuestion]);
  const overallSummary = useMemo(() => {
    if (finalEvaluations.length === 0) {
      return { score: 0, clarity: 0, confidence: 0, improvements: "No interview responses were evaluated." };
    }
    const avg = (vals: number[]) =>
      Math.round((vals.reduce((sum, v) => sum + v, 0) / Math.max(1, vals.length)) * 10) / 10;
    const score = avg(finalEvaluations.map((e) => e.score));
    const clarity = avg(finalEvaluations.map((e) => e.communication));
    const confidence = avg(finalEvaluations.map((e) => e.confidence));
    const improvements = finalEvaluations[finalEvaluations.length - 1]?.feedback ?? "Keep practicing concise answers.";
    return { score, clarity, confidence, improvements };
  }, [finalEvaluations]);

  const requestMediaAccess = useCallback(async () => {
    setIsRequestingMedia(true);
    setError(null);

    try {
      const liveStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setMediaPermission("granted");
      setStream((prev) => {
        prev?.getTracks().forEach((track) => track.stop());
        return liveStream;
      });

      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = liveStream;
        await liveVideoRef.current.play();
      }
    } catch {
      setMediaPermission("denied");
      setError("Could not access webcam/microphone. Please allow browser permissions.");
    } finally {
      setIsRequestingMedia(false);
    }
  }, []);

  const fetchQuestion = useCallback(async () => {
    setLoading(true);
    setError(null);
    setTranscript("");
    setEvaluation(null);
    setIsSaving(false);
    setSaveMessage("");
    setSaveError("");
    setSavedQuestionIndex(null);
    setRepeatCount(0);
    setVideoBlob(null);

    try {
      const res = await fetch("/api/interview/question", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobRole: JOB_ROLE }),
      });

      const data = (await res.json()) as Partial<QuestionResponse> & { error?: string };

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to generate question");
      }

      if (!data.question || typeof data.question !== "string") {
        throw new Error("Invalid question response");
      }

      setQuestion(data.question);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate question");
      setQuestion("");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchQuestion();
  }, [fetchQuestion]);

  useEffect(() => {
    void requestMediaAccess();
  }, [requestMediaAccess]);

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  useEffect(() => {
    async function readPermissionState() {
      if (!("permissions" in navigator) || !navigator.permissions?.query) return;
      try {
        const cam = await navigator.permissions.query({
          name: "camera" as PermissionName,
        });
        const mic = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        });

        if (cam.state === "granted" && mic.state === "granted") {
          setMediaPermission("granted");
          return;
        }
        if (cam.state === "denied" || mic.state === "denied") {
          setMediaPermission("denied");
          return;
        }
        setMediaPermission("prompt");
      } catch {
        // Not all browsers support both permission names.
      }
    }

    void readPermissionState();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
    };
  }, [recordedVideoUrl]);

  useEffect(() => {
    return () => {
      if (questionAudioRef.current) {
        questionAudioRef.current.pause();
        questionAudioRef.current = null;
      }
      if (questionAudioUrlRef.current) {
        URL.revokeObjectURL(questionAudioUrlRef.current);
        questionAudioUrlRef.current = null;
      }
      if (speakingTimeoutRef.current) {
        window.clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = null;
      }
    };
  }, []);

  function startRecording() {
    if (isRecording) return;
    if (mediaRecorder?.state === "recording") return;
    if (!stream) {
      setShouldAutoStartRecording(true);
      return;
    }

    setError(null);
    setVideoBlob(null);
    setTranscript("");
    setEvaluation(null);
    setIsSaving(false);
    setSaveMessage("");
    setSaveError("");
    setSavedQuestionIndex(null);
    setElapsedSeconds(0);
    const chunks: BlobPart[] = [];

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    } catch {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstart = () => setIsRecording(true);
    recorder.onstop = () => {
      setIsRecording(false);
      if (discardNextRecordingRef.current) {
        discardNextRecordingRef.current = false;
        return;
      }
      const blob = new Blob(chunks, { type: "video/webm" });
      setVideoBlob(blob);
    };

    setMediaRecorder(recorder);
    recorder.start();
  }

  async function speakQuestion(text: string) {
    try {
      setIsSpeaking(true);

      if (questionAudioRef.current) {
        questionAudioRef.current.pause();
        questionAudioRef.current = null;
      }
      if (questionAudioUrlRef.current) {
        URL.revokeObjectURL(questionAudioUrlRef.current);
        questionAudioUrlRef.current = null;
      }
      if (speakingTimeoutRef.current) {
        window.clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = null;
      }

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? "TTS request failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      questionAudioUrlRef.current = url;

      const audio = new Audio(url);
      questionAudioRef.current = audio;

      // Safety fallback: some browsers can miss onended for blob audio.
      speakingTimeoutRef.current = window.setTimeout(() => {
        setIsSpeaking(false);
        setShouldAutoStartRecording(true);
      }, 15000);

      audio.onended = () => {
        if (speakingTimeoutRef.current) {
          window.clearTimeout(speakingTimeoutRef.current);
          speakingTimeoutRef.current = null;
        }
        setIsSpeaking(false);
        setShouldAutoStartRecording(true);
      };
      audio.onerror = () => {
        if (speakingTimeoutRef.current) {
          window.clearTimeout(speakingTimeoutRef.current);
          speakingTimeoutRef.current = null;
        }
        setIsSpeaking(false);
        setShouldAutoStartRecording(true);
      };

      await audio.play();
    } catch (ttsError) {
      console.error("TTS Error:", ttsError);
      if (speakingTimeoutRef.current) {
        window.clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = null;
      }
      setIsSpeaking(false);
      setShouldAutoStartRecording(true);
    }
  }

  function stopRecording() {
    if (!mediaRecorder || mediaRecorder.state !== "recording") return;
    mediaRecorder.stop();
  }

  const advanceToNextQuestion = useCallback(async () => {
    if (questionIndex >= MAX_QUESTIONS) {
      setInterviewCompleted(true);
      return;
    }
    setQuestionIndex((prev) => prev + 1);
    await fetchQuestion();
  }, [fetchQuestion, questionIndex]);

  useEffect(() => {
    if (!isRecording) return;
    const tick = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(tick);
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording) return;
    if (elapsedSeconds < MAX_RECORDING_SECONDS) return;
    stopRecording();
  }, [elapsedSeconds, isRecording]);

  useEffect(() => {
    async function transcribeAnswer() {
      if (!videoBlob) return;

      setIsTranscribing(true);
      setError(null);
      setTranscript("");

      try {
        const formData = new FormData();
        formData.append("audio", videoBlob, "answer.webm");

        const res = await fetch("/api/interview/transcribe", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json()) as { transcript?: string; error?: string };
        if (!res.ok) {
          throw new Error(data.error ?? "Failed to transcribe answer");
        }

        if (!data.transcript || typeof data.transcript !== "string") {
          throw new Error("Invalid transcription response");
        }

        setTranscript(data.transcript);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Transcription failed");
      } finally {
        setIsTranscribing(false);
      }
    }

    void transcribeAnswer();
  }, [videoBlob]);

  useEffect(() => {
    async function evaluateAnswer() {
      if (!transcript.trim()) return;

      setIsEvaluating(true);
      setError(null);
      setEvaluation(null);

      try {
        const res = await fetch("/api/interview/evaluate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
            transcript,
          }),
        });

        const data = (await res.json()) as Partial<Evaluation> & { error?: string };
        if (!res.ok) {
          throw new Error(data.error ?? "Failed to evaluate answer");
        }

        if (
          typeof data.score !== "number" ||
          typeof data.communication !== "number" ||
          typeof data.technicalKnowledge !== "number" ||
          typeof data.confidence !== "number" ||
          typeof data.feedback !== "string"
        ) {
          throw new Error("Invalid evaluation response");
        }

        setEvaluation({
          score: data.score,
          communication: data.communication,
          technicalKnowledge: data.technicalKnowledge,
          confidence: data.confidence,
          feedback: data.feedback,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Evaluation failed");
      } finally {
        setIsEvaluating(false);
      }
    }

    if (!isTranscribing && transcript.trim()) {
      void evaluateAnswer();
    }
  }, [isTranscribing, question, transcript]);

  useEffect(() => {
    async function saveInterviewResult() {
      if (!evaluation || !transcript.trim() || !question.trim()) return;
      if (savedQuestionIndex === questionIndex) return;

      const candidateId = getCandidateId() ?? "";
      const params = new URLSearchParams(
        typeof window !== "undefined" ? window.location.search : "",
      );
      const jobId = params.get("jobId") ?? "unknown_job";

      if (!candidateId) {
        setSaveError("Could not save result: missing candidate session.");
        return;
      }

      setIsSaving(true);
      setSaveError("");
      setSaveMessage("");

      try {
        const res = await fetch("/api/interview/save", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            candidateId,
            jobId,
            question,
            transcript,
            score: evaluation.score,
            communication: evaluation.communication,
            technicalKnowledge: evaluation.technicalKnowledge,
            confidence: evaluation.confidence,
            feedback: evaluation.feedback,
          }),
        });

        const data = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || data.success !== true) {
          throw new Error(data.error ?? "Failed to save interview result");
        }

        setSavedQuestionIndex(questionIndex);
        setEvaluationsByQuestion((prev) => ({
          ...prev,
          [questionIndex]: evaluation,
        }));
        setSaveMessage("Answer saved successfully");
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Failed to save interview result");
      } finally {
        setIsSaving(false);
      }
    }

    void saveInterviewResult();
  }, [evaluation, question, questionIndex, savedQuestionIndex, transcript]);

  useEffect(() => {
    if (!shouldAutoStartRecording) return;
    if (!hasAcceptedInstructions) return;
    if (isRecording || isTranscribing || isEvaluating || isSaving || loading || interviewCompleted) return;
    if (mediaPermission !== "granted" || !stream) return;

    setShouldAutoStartRecording(false);
    startRecording();
  }, [
    shouldAutoStartRecording,
    hasAcceptedInstructions,
    isRecording,
    isTranscribing,
    isEvaluating,
    isSaving,
    loading,
    interviewCompleted,
    mediaPermission,
    stream,
  ]);

  useEffect(() => {
    if (!question.trim() || loading || interviewCompleted) return;
    if (!hasAcceptedInstructions) return;
    if (isRecording || isTranscribing || isEvaluating || isSaving) return;
    if (savedQuestionIndex === questionIndex) return;
    if (suppressAutoSpeakOnceRef.current) {
      suppressAutoSpeakOnceRef.current = false;
      return;
    }

    setIsSpeaking(true);
    const timer = window.setTimeout(() => {
      void speakQuestion(question);
    }, 500);

    return () => {
      window.clearTimeout(timer);
      if (questionAudioRef.current) {
        questionAudioRef.current.pause();
        questionAudioRef.current = null;
      }
      if (questionAudioUrlRef.current) {
        URL.revokeObjectURL(questionAudioUrlRef.current);
        questionAudioUrlRef.current = null;
      }
      setIsSpeaking(false);
    };
  }, [
    question,
    loading,
    interviewCompleted,
    hasAcceptedInstructions,
    isRecording,
    isTranscribing,
    isEvaluating,
    isSaving,
    savedQuestionIndex,
    questionIndex,
  ]);

  useEffect(() => {
    if (interviewCompleted) return;
    if (isRecording || isTranscribing || isEvaluating || isSaving || loading) return;
    if (savedQuestionIndex !== questionIndex) return;
    const timer = window.setTimeout(() => {
      void advanceToNextQuestion();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [
    interviewCompleted,
    isRecording,
    isTranscribing,
    isEvaluating,
    isSaving,
    loading,
    savedQuestionIndex,
    questionIndex,
    advanceToNextQuestion,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const container = document.getElementById("interview-container");
    container?.scrollTo({ top: 0, behavior: "smooth" });
  }, [questionIndex]);

  async function handleRepeatOrSkip() {
    if (loading || interviewCompleted || isSpeaking) return;
    if (repeatCount < MAX_REPEATS_PER_QUESTION) {
      suppressAutoSpeakOnceRef.current = true;
      setRepeatCount((prev) => prev + 1);
      setError(null);
      setTranscript("");
      setEvaluation(null);
      setIsSaving(false);
      setSaveMessage("");
      setSaveError("");
      setSavedQuestionIndex(null);
      setVideoBlob(null);
      setElapsedSeconds(0);
      if (isRecording) {
        discardNextRecordingRef.current = true;
        stopRecording();
      }
      await speakQuestion(question);
      return;
    }

    setShouldAutoStartRecording(false);
    if (isRecording) {
      discardNextRecordingRef.current = true;
      stopRecording();
    }
    await advanceToNextQuestion();
  }

  const reachedLimit = interviewCompleted;
  const timerText = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(
    elapsedSeconds % 60,
  ).padStart(2, "0")}`;

  if (reachedLimit) {
    return (
      <div className="h-screen bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <Card padding="p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Interview Completed</p>
            <h2 className="mt-2 text-2xl font-semibold text-gray-800">Final AI Results</h2>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Overall Score</p>
                <p className="mt-1 text-xl font-semibold text-gray-800">{overallSummary.score} / 10</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Clarity</p>
                <p className="mt-1 text-xl font-semibold text-gray-800">{overallSummary.clarity}</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Confidence</p>
                <p className="mt-1 text-xl font-semibold text-gray-800">{overallSummary.confidence}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-xs text-gray-500">Improvements</p>
              <p className="mt-1 text-sm text-gray-800">{overallSummary.improvements}</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const cameraDetected = !!stream?.getVideoTracks().length;
  const micDetected = !!stream?.getAudioTracks().length;
  const permissionsAllowed = mediaPermission === "granted";
  const readyChecks = isOnline && cameraDetected && micDetected && permissionsAllowed;

  if (!hasAcceptedInstructions) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <Card padding="p-6" className="border-slate-200">
            <p className="text-3xl font-semibold text-slate-900">AI Interview Instructions</p>
            <p className="mt-2 text-sm text-slate-600">
              Please review the following requirements before starting your interview.
            </p>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
              <ul className="space-y-2 text-sm text-slate-700">
                <li>• Ensure you have a stable internet connection</li>
                <li>• Allow camera and microphone access</li>
                <li>• Sit in a quiet and well-lit environment</li>
                <li>• Keep your face clearly visible throughout the interview</li>
                <li>• Do not switch tabs, minimize the window, or leave the screen</li>
                <li>• Avoid using phones, notes, or external help</li>
                <li>• Speak clearly and answer confidently</li>
                <li>• Complete responses within the allowed time</li>
                <li>• Keep unnecessary keyboard usage minimal</li>
              </ul>
            </div>

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-sm font-semibold text-amber-900">Monitoring Notice</p>
              <p className="mt-1 text-sm text-amber-900/90">
                For fair evaluation, the system may monitor: Tab switching, Camera activity, Microphone activity, Eye
                movement, Multiple face detection, and Unusual keyboard activity. Any suspicious activity may impact
                your evaluation.
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-800">System Check</p>
              <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                <StatusRow label="Camera detected" ok={cameraDetected} />
                <StatusRow label="Microphone detected" ok={micDetected} />
                <StatusRow label="Internet stable" ok={isOnline} />
                <StatusRow label="Browser permissions allowed" ok={permissionsAllowed} />
              </div>
              {!readyChecks ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => {
                    void requestMediaAccess();
                  }}
                  disabled={isRequestingMedia}
                >
                  {isRequestingMedia ? "Checking..." : "Re-check Devices"}
                </Button>
              ) : null}
            </div>

            <label className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300"
              />
              <span className="text-sm text-slate-700">
                I have read and understood the interview instructions and agree to continue.
              </span>
            </label>

            <div className="mt-5 flex justify-end">
              <Button
                type="button"
                disabled={!consentChecked}
                className="bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300"
                onClick={() => {
                  setHasAcceptedInstructions(true);
                }}
              >
                I Understand, Start Interview
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-slate-50/95 pb-4 pt-3 backdrop-blur">
        <div className="mx-auto max-w-5xl px-6">
          <Card padding="p-5" className="border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Question {questionIndex} / {MAX_QUESTIONS}
            </p>
            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-slate-700 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-sm font-medium text-gray-800">{progress}%</p>
            </div>
            {loading ? (
              <p className="mt-4 text-xl font-semibold leading-relaxed text-gray-800">Generating AI Question...</p>
            ) : error ? (
              <p className="mt-4 text-xl font-semibold leading-relaxed text-red-600">{error}</p>
            ) : (
              <p className="mt-4 text-xl font-semibold leading-relaxed text-gray-800">{question}</p>
            )}
          </Card>
        </div>
      </div>

      <div id="interview-container" className="flex-1 overflow-hidden">
        <div className="flex h-full min-h-0 flex-col px-6 pb-24">
        {mediaPermission !== "granted" ? (
          <Card padding="p-5" className="mx-auto mt-6 max-w-7xl border-slate-100 bg-slate-50 transition hover:shadow-md">
            <p className="text-sm font-medium text-gray-800">
              Enable camera and microphone to start your AI interview.
            </p>
            <p className="mt-1 text-xs text-gray-600">
              We request permission securely in-browser and only for this session.
            </p>
            <Button
              type="button"
              onClick={() => {
                void requestMediaAccess();
              }}
              disabled={isRequestingMedia}
              className="mt-3 rounded-xl bg-slate-700 px-4 py-2 font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {isRequestingMedia ? "Requesting permission..." : "Enable Camera & Microphone"}
            </Button>
          </Card>
        ) : null}

        <div className="flex-1 min-h-0 py-2">
          <div className="mx-auto grid h-full w-full max-w-6xl items-center gap-4 md:grid-cols-[220px_minmax(0,1fr)_220px]">
            <Card padding="p-4" className="border-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Interview Status</p>
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                <span className={`h-2 w-2 rounded-full ${isRecording ? "animate-pulse bg-red-500" : "bg-gray-400"}`} />
                <span>{isSpeaking ? "AI is asking..." : isRecording ? "Recording..." : "Preparing..."}</span>
              </div>
              {isRecording ? (
                <p className="mt-3 inline-flex rounded-md bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-700">
                  {timerText}
                </p>
              ) : null}
              {(isTranscribing || isEvaluating || isSaving) && (
                <p className="mt-3 text-xs text-slate-500">
                  {isTranscribing
                    ? "Processing answer..."
                    : isEvaluating
                      ? "Generating AI feedback..."
                      : isSaving
                        ? "Saving result..."
                        : "Preparing next question..."}
                </p>
              )}
            </Card>

            <div className="aspect-video w-full max-h-[40vh] overflow-hidden rounded-2xl border border-slate-300/70 bg-black shadow-xl">
              <video
                ref={liveVideoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-cover transform scale-x-[-1]"
              />
            </div>

            <Card padding="p-4" className="border-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Controls</p>
              <Button
                type="button"
                onClick={() => {
                  void handleRepeatOrSkip();
                }}
                disabled={loading || reachedLimit || mediaPermission !== "granted" || isSpeaking}
                className="mt-3 w-full bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300"
              >
                {repeatCount < MAX_REPEATS_PER_QUESTION
                  ? `Repeat Question (${MAX_REPEATS_PER_QUESTION - repeatCount} left)`
                  : "Skip Question →"}
              </Button>
            </Card>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="inline-flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${ok ? "bg-emerald-500" : "bg-rose-500"}`} />
      <span>{ok ? `✓ ${label}` : `✕ ${label}`}</span>
    </div>
  );
}
