"use client";

type FileUploadProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export default function FileUpload({ file, onFileChange }: FileUploadProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#1E293B]">
        Resume (PDF or DOCX)
      </label>
      <input
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(event) => {
          const selected = event.target.files?.[0] ?? null;
          onFileChange(selected);
        }}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-700"
      />
      {file ? (
        <p className="text-xs text-slate-500">
          Selected: {file.name}
        </p>
      ) : null}
    </div>
  );
}

