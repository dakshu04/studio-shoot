// Preview.tsx
type PreviewProps = {
  imageUrl: string;
};

export default function Preview({ imageUrl }: PreviewProps) {
  return (
    <div className="mt-5">
      <h2 className="text-xl font-bold mb-2">Preview Section</h2>
      <img
        src={imageUrl}
        alt="Generated Preview"
        className="rounded-lg shadow-md max-w-sm"
      />
    </div>
  );
}
