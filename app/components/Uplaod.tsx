import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { useState } from "react";
import Preview from "./Preview";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleUpload = async () => {
    if (!file) {
      return alert("Please select a file first");
    }

    const formData = new FormData();
    formData.append("file", file); // only one file

    setLoading(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        console.log(res);
        return;
      }

      const data = await res.json();
      console.log(data)
      if(data.previewUrl) {
        setPreviewUrl(data.previewUrl)
      } else {
        setPreviewUrl(data.fullResUrl)
      }
      console.log("Upload Success:", data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-white">
      Upload Section
      <div className="pt-2">
        <input type="file" 
        accept="image/*"
        onChange={(e) => e.target.files && setFile(e.target.files[0])}/>
      </div> 
      <div className="pt-5">
        <Button
          disabled={!file || loading}
          onClick={handleUpload}
          className="bg-white cursor-pointer text-black hover:bg-slate-100 hover:text-black"
        >
          {loading ? "Generating" : "Upload"}
        </Button>
      </div>
      {previewUrl && <Preview imageUrl={previewUrl} />}
    </div>
  );
}
