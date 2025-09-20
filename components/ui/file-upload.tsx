import { cn } from "@/lib/utils";
import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { IconUpload } from "@tabler/icons-react";
import { useDropzone } from "react-dropzone";

// Motion variants
const mainVariant = {
  initial: { x: 0, y: 0 },
  animate: { x: 20, y: -20, opacity: 0.9 },
};

const secondaryVariant = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
};

export const FileUpload = ({ onChange }: { onChange?: (files: File[]) => void }) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
    onChange?.(newFiles);
  };

  const handleClick = () => fileInputRef.current?.click();

  const { getRootProps, isDragActive } = useDropzone({
    multiple: false,
    noClick: true,
    onDrop: handleFileChange,
  });

  return (
    <div className="w-full" {...getRootProps()}>
      <motion.div
        onClick={handleClick}
        whileHover="animate"
        className="p-10 block rounded-lg cursor-pointer w-full relative overflow-hidden bg-gray-50 dark:bg-neutral-900"
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={e => handleFileChange(Array.from(e.target.files || []))}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center relative z-10">
          <p className="font-bold text-neutral-900 dark:text-neutral-300 text-base">
            Upload file
          </p>
          <p className="font-normal text-neutral-600 dark:text-neutral-400 text-base mt-2 text-center">
            Drag or drop your files here or click to upload
          </p>

          <div className="relative w-full mt-10 max-w-xl mx-auto">
            {files.length ? (
              files.map((file, idx) => <UploadedFile key={idx} file={file} />)
            ) : (
              <motion.div
                layoutId="file-upload"
                variants={mainVariant}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn(
                  "flex items-center justify-center h-32 mt-4 w-full rounded-md border border-neutral-300 dark:border-neutral-700",
                  "bg-white dark:bg-neutral-800"
                )}
              >
                {isDragActive ? (
                  <motion.p className="text-neutral-600 flex flex-col items-center">
                    Drop it
                    <IconUpload className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
                  </motion.p>
                ) : (
                  <IconUpload className="h-4 w-4 text-neutral-600 dark:text-neutral-300" />
                )}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Uploaded file display
const UploadedFile = ({ file }: { file: File }) => (
  <div className="relative overflow-hidden bg-white dark:bg-neutral-900 flex flex-col p-4 mt-4 w-full rounded-md border border-neutral-200 dark:border-neutral-700 shadow-sm">
    <div className="flex justify-between w-full items-center gap-4">
      <p className="text-base text-neutral-700 dark:text-neutral-300 truncate max-w-xs">{file.name}</p>
      <p className="rounded-lg px-2 py-1 w-fit shrink-0 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-white">
        {(file.size / (1024 * 1024)).toFixed(2)} MB
      </p>
    </div>
    <div className="flex text-sm md:flex-row flex-col items-start md:items-center w-full mt-2 justify-between text-neutral-600 dark:text-neutral-400">
      <p className="px-1 py-0.5 rounded-md bg-gray-100 dark:bg-neutral-800">{file.type}</p>
      <p>modified {new Date(file.lastModified).toLocaleDateString()}</p>
    </div>
  </div>
);
