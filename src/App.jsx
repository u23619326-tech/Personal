import { useState } from "react";
import "./App.css";

function App() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showExtraction, setShowExtraction] = useState(false);

  const boxStyle = {
  backgroundColor: "white",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
  padding: "20px 40px",
  width: "800px", // fixed width
  maxWidth: "100%", // never exceed screen width
  boxSizing: "border-box",
};



  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files);

    for (let file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("http://localhost:5000/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errorData = await res.json();
          alert(errorData.message || errorData.error || "Upload failed");
          continue;
        }

        const data = await res.json();

        setUploadedFiles((prev) => [
          ...prev,
          { file, uploadedAt: new Date(), serverPath: data.file.path },
        ]);

        setShowExtraction(true);
        setTimeout(() => setShowExtraction(false), 5000);
      } catch (err) {
        console.error("Upload failed:", err);
        alert("Upload failed: " + err.message);
      }
    }
  };

  const triggerFileInput = () => {
    document.getElementById("fileInput").click();
  };

  const deleteFile = async (index) => {
    const fileToDelete = uploadedFiles[index];

    try {
      await fetch(
        `http://localhost:5000/delete?path=${encodeURIComponent(
          fileToDelete.serverPath
        )}`,
        {
          method: "DELETE",
        }
      );

      setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const renameFile = async (index) => {
    const oldFile = uploadedFiles[index];
    const newName = prompt("Enter new file name:", oldFile.file.name);

    if (!newName) return;

    try {
      const res = await fetch("http://localhost:5000/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPath: oldFile.serverPath,
          newName: newName,
        }),
      });
      const data = await res.json();

      setUploadedFiles((prev) => {
        const newFiles = [...prev];
        newFiles[index].file = new File([newFiles[index].file], newName, {
          type: newFiles[index].file.type,
        });
        newFiles[index].serverPath = data.newPath;
        return newFiles;
      });
    } catch (err) {
      console.error("Rename failed:", err);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fafafa",
      }}
    >
      {/* Header */}
      <header
        style={{
          backgroundColor: "white",
          color: "#111",
          padding: "16px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: "bold" }}>
          Upload Dashboard
        </h1>
        <nav style={{ display: "flex", gap: "20px" }}>
          <a href="#" style={{ color: "#0366d6", textDecoration: "none" }}>
            Home
          </a>
        </nav>
      </header>

      {/* Main */}
      <main
  style={{
    flex: 1,
    padding: "2vw 3vw",
    display: "flex",
    flexDirection: "column",
    gap: "2vh",
    width: "100%",
    boxSizing: "border-box",
    alignItems: "center" // center child boxes horizontally
  }}
>


        {/* Success Banner */}
        {showExtraction && (
          <div
            style={{
              backgroundColor: "#cce5ff",
              borderRadius: "12px",
              padding: "20px 40px",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "8px",
              color: "#0366d6",
              fontWeight: "bold",
              boxSizing: "border-box",
            }}
          >
            <span>Upload successful!</span>
            <p
              style={{
                fontSize: "13px",
                color: "#0366d6",
                fontWeight: "normal",
                margin: 0,
              }}
            >
              Your PDF file has been uploaded successfully.
            </p>
          </div>
        )}

        {/* Upload Box */}
        <div style={boxStyle}>
          <h2
            style={{
              marginBottom: "12px",
              color: "#111",
              textAlign: "left",
              lineHeight: "1.2",
            }}
          >
            Upload File
          </h2>
          <input
            id="fileInput"
            type="file"
            multiple
            accept="application/pdf"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <div
            onClick={triggerFileInput}
            style={{
              border: "2px dashed #d0d7de",
              padding: "40px 30px",
              borderRadius: "12px",
              backgroundColor: "#f8f9fa",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "16px",
              cursor: "pointer",
              transition: "all 0.3s ease",
              minHeight: "200px"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#0366d6";
              e.currentTarget.style.backgroundColor = "#f6f8fa";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#d0d7de";
              e.currentTarget.style.backgroundColor = "#f8f9fa";
            }}
          >
            <div style={{
              width: "80px",
              height: "80px",
              backgroundColor: "#e1f5fe",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "8px"
            }}>
              <svg width="36" height="36" fill="#0366d6" viewBox="0 0 24 24">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
              </svg>
            </div>
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  fontSize: "16px",
                  fontWeight: "bold",
                  margin: "0 0 8px 0",
                  color: "#222",
                }}
              >
                Drop PDF files here
              </p>
              <p
                style={{
                  fontSize: "13px",
                  color: "#555",
                  margin: 0,
                  lineHeight: "1.5"
                }}
              >
                or <span style={{ color: "#0366d6", fontWeight: "500" }}>click to browse</span>
              </p>
              <p
                style={{
                  fontSize: "13px",
                  color: "#555",
                  margin: "8px 0 0 0",
                }}
              >
                Maximum file size: 10MB. Supported format: PDF only
              </p>
            </div>
          </div>
        </div>

        {/* Uploaded Files */}
        <div style={boxStyle}>
          <h2
            style={{ margin: "0 0 8px 0", textAlign: "left", color: "#111" }}
          >
            Uploaded Files
          </h2>
          <div
            style={{
              height: "1px",
              backgroundColor: "#eee",
              marginBottom: "8px",
              width: "100%",
            }}
          ></div>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {uploadedFiles.length === 0 && (
              <li style={{ padding: "6px 0", color: "#555" }}>
                No files uploaded yet
              </li>
            )}
            {uploadedFiles.map((item, index) => (
              <li
                key={index}
                style={{
                  padding: "6px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src="/pdf_icon.png"
                    alt="PDF"
                    style={{
                      width: "24px",
                      height: "28px",
                      flexShrink: 0,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                    }}
                  >
                    <span
                      title={item.file.name}
                      style={{
                        fontWeight: 600,
                        color: "#111",
                        maxWidth: "250px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "inline-block",
                      }}
                    >
                      {item.file.name}
                    </span>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#888",
                        marginTop: "2px",
                        alignSelf: "flex-start",
                      }}
                    >
                      {(item.file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  {/* Rename Icon */}
                  <svg
                    onClick={() => renameFile(index)}
                    style={{ cursor: "pointer" }}
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="#555"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"></path>
                  </svg>

                  {/* Delete Icon */}
                  <svg
                    onClick={() => deleteFile(index)}
                    style={{ cursor: "pointer" }}
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="#555"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14H6L5 6"></path>
                    <path d="M10 11v6"></path>
                    <path d="M14 11v6"></path>
                    <path d="M9 6V4h6v2"></path>
                  </svg>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Upload Guidelines */}
        <div
          style={{
            backgroundColor: "#e0f0ff",
            borderRadius: "12px",
            padding: "20px",
            width: "100%",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "row",
            gap: "12px",
            color: "#0366d6",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              border: "2px solid #0366d6",
              borderRadius: "50%",
              width: "20px",
              height: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "12px",
              fontWeight: "bold",
              flexShrink: 0,
              marginTop: "2px",
            }}
          >
            i
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              flex: 1,
              minWidth: 0,
            }}
          >
            <span style={{ fontWeight: "bold", marginBottom: "6px" }}>
              Upload Guidelines
            </span>
            <ul
              style={{
                margin: 0,
                paddingLeft: "20px",
                listStyleType: "disc",
                fontWeight: "normal",
                fontSize: "13px",
                color: "#0366d6",
                textAlign: "left",
              }}
            >
              <li>Only PDF files are supported for studyguide extraction.</li>
              <li>Maximum file size is 10MB per upload.</li>
              <li>
                Extracted data can be viewed once processing is complete.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;