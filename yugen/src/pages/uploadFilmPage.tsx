// src/pages/UploadPage.tsx
import * as React from "react";
import UploadForm from "../features/upload/components/UploadForm";

const UploadPage: React.FC = () => {
  return (
    <>
      <div className="min-h-screen text-foreground p-6">
        <UploadForm />
      </div>
    </>
  );
};

export default UploadPage;
