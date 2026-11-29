import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import "./ResumeViewer.css";
import { resumeAPI, resumeApiPdf, resumeApiDoxc } from "../../../shared/services/apiService";
import TinyMCEViewer from "../../../shared/components/editor/TinyMCEViewer";
import DocxViewer from "../../../shared/components/viewers/DocxViewer";

// PDF.js worker (version in /public matches react-pdf's pdfjs-dist 4.8.69)
pdfjs.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL || ""}/pdf.worker.min.js`;

const formatDate = dateString => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const TAB_ORDER = ["pdf", "html", "docx", "video", "text"];

const getAvailableTabs = resume => {
  if (!resume) return [];
  const has = {
    pdf: !!resume.pdfFile?.url,
    html: !!resume.htmlFile?.url,
    docx: !!resume.docxFile?.url,
    video: !!resume.videoFile?.url,
    text: !!resume.textContent,
  };
  const titles = { pdf: "PDF", html: "HTML", docx: "DOCX", video: "Video", text: "Text" };
  return TAB_ORDER.filter(id => has[id]).map(id => ({ id, title: titles[id] }));
};

// ---------- shared small UI pieces (all colors come from the theme CSS variables) ----------
const cardClass =
  "rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] shadow-[var(--shadow-lg)] overflow-hidden";

const CardHeader = ({ children }) => (
  <div className="bg-gradient-to-r from-[var(--primary-dark)] to-[var(--secondary-dark)] px-4 py-3">
    <h2 className="text-lg md:text-xl font-bold text-white tracking-wide">{children}</h2>
  </div>
);

const InfoRow = ({ label, children }) => (
  <p className="text-base leading-relaxed text-[var(--text-secondary)]">
    <span className="font-semibold text-[var(--text-primary)]">{label}: </span>
    {children}
  </p>
);

const btnBase =
  "inline-flex items-center justify-center px-4 py-2 text-base font-semibold rounded-lg shadow transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--primary-main)]";

// ---------- PDF viewer: owns all PDF state, so nothing outside can reset it ----------
const PdfViewer = ({ url, downloadUrl }) => {
  const [numPages, setNumPages] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadError, setLoadError] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollRef = useRef(null);
  const pageRefs = useRef([]);

  // Fit the page to the available width (works on phones too)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () => setContainerWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const baseWidth = Math.max(Math.min(containerWidth - 24, 900), 280);

  const scrollToPage = useCallback(
    n => {
      const container = scrollRef.current;
      const target = pageRefs.current[n - 1];
      if (!container || !target) return;
      container.scrollTo({ top: target.offsetTop - 8, behavior: "smooth" });
      setCurrentPage(n);
    },
    []
  );

  // Keep "Page X of Y" in sync while the visitor scrolls
  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container || !numPages) return;
    const mid = container.scrollTop + container.clientHeight / 3;
    let page = 1;
    pageRefs.current.forEach((el, i) => {
      if (el && el.offsetTop <= mid) page = i + 1;
    });
    setCurrentPage(prev => (prev === page ? prev : page));
  };

  const zoomButton =
    "px-3 py-1.5 text-base font-semibold rounded-md bg-white/15 text-white hover:bg-white/30 transition disabled:opacity-40";

  if (loadError) {
    return (
      <div className="p-8 text-center text-[var(--text-primary)]">
        <p className="text-lg mb-4">The PDF preview could not be loaded.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnBase} bg-[var(--primary-dark)] text-white`}
          >
            Open PDF in new tab
          </a>
          <a href={downloadUrl} download className={`${btnBase} bg-red-600 text-white`}>
            Download PDF
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[var(--primary-dark)] to-[var(--secondary-dark)] px-4 py-3">
        <p className="text-base md:text-lg font-bold text-white">
          {numPages ? `Page ${currentPage} of ${numPages}` : "Loading PDF..."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className={zoomButton}
            onClick={() => setZoom(z => Math.max(+(z - 0.1).toFixed(2), 0.5))}
            aria-label="Zoom out"
          >
            −
          </button>
          <button className={zoomButton} onClick={() => setZoom(1)} aria-label="Fit to width">
            {Math.round(zoom * 100)}%
          </button>
          <button
            className={zoomButton}
            onClick={() => setZoom(z => Math.min(+(z + 0.1).toFixed(2), 2.5))}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            className={zoomButton}
            onClick={() => scrollToPage(Math.max(currentPage - 1, 1))}
            disabled={currentPage <= 1}
          >
            Prev
          </button>
          <button
            className={zoomButton}
            onClick={() => scrollToPage(Math.min(currentPage + 1, numPages || 1))}
            disabled={!numPages || currentPage >= numPages}
          >
            Next
          </button>
        </div>
      </div>

      {/* Pages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative w-full max-h-[80vh] overflow-auto bg-slate-200 dark:bg-slate-800 py-4"
      >
        <Document
          file={url}
          loading={
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary-main)]" />
            </div>
          }
          onLoadSuccess={({ numPages: n }) => {
            setNumPages(n);
            setCurrentPage(1);
          }}
          onLoadError={() => setLoadError(true)}
          error={null}
        >
          <div className="flex flex-col items-center gap-4">
            {Array.from({ length: numPages || 0 }, (_, idx) => (
              <div
                key={idx}
                ref={el => (pageRefs.current[idx] = el)}
                className="shadow-xl bg-white"
              >
                <Page
                  pageNumber={idx + 1}
                  width={Math.round(baseWidth * zoom)}
                  renderTextLayer
                  renderAnnotationLayer
                />
              </div>
            ))}
          </div>
        </Document>
      </div>
    </div>
  );
};

// ---------- Page ----------
const ResumeViewer = () => {
  const location = useLocation();
  const [resumes, setResumes] = useState([]);
  const [selectedResumeIdx, setSelectedResumeIdx] = useState(0);
  const [pickedTab, setPickedTab] = useState(null); // tab chosen by the visitor
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tab requested by the buttons on the home page ("cv" means the PDF)
  const requestedTab = useMemo(() => {
    const t = location.state?.activeTab;
    return t === "cv" ? "pdf" : t || null;
  }, [location.state]);

  // Fetch once. A cancelled flag makes React StrictMode's double-run harmless.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await resumeAPI.getAllResumes();
        if (!cancelled) setResumes(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch resumes");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedResume = resumes[selectedResumeIdx];
  const availableTabs = useMemo(() => getAvailableTabs(selectedResume), [selectedResume]);

  // The tab on screen is DERIVED (no effects), so a re-fetch can never switch or blank it.
  const currentTab = useMemo(() => {
    const ids = availableTabs.map(t => t.id);
    if (pickedTab && ids.includes(pickedTab)) return pickedTab;
    if (requestedTab && ids.includes(requestedTab)) return requestedTab;
    return ids[0] || null;
  }, [availableTabs, pickedTab, requestedTab]);

  const pdfDownloadUrl = useMemo(
    () => (selectedResume?.pdfFile?.url ? resumeApiPdf(selectedResume._id) : null),
    [selectedResume]
  );
  const docxDownloadUrl = useMemo(
    () => (selectedResume?.docxFile?.url ? resumeApiDoxc(selectedResume._id) : null),
    [selectedResume]
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-96 text-lg text-[var(--text-primary)]">
        Loading resume...
      </div>
    );

  if (error)
    return (
      <div className="text-center mt-12 px-4">
        <p className="text-lg text-red-600 dark:text-red-400 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className={`${btnBase} bg-[var(--primary-dark)] text-white`}
        >
          Try again
        </button>
      </div>
    );

  if (!selectedResume)
    return (
      <div className="text-center mt-12 text-lg text-[var(--text-primary)]">No resumes found.</div>
    );

  const pickResume = idx => {
    setSelectedResumeIdx(idx);
    setPickedTab(null);
  };

  return (
    <div className="resumeViewerContainer flex flex-col md:flex-row gap-8 max-w-7xl mx-auto p-4 md:p-6 text-[var(--text-primary)]">
      <Helmet>
        <title>Resume | Saifuddin Ahammed Munna</title>
        <meta
          name="description"
          content="Resume of Saifuddin Ahammed Munna - Full Stack (MERN + SQL) developer. View or download as PDF."
        />
      </Helmet>
      <h1 className="sr-only">Resume of Saifuddin Ahammed Munna - Full Stack Developer</h1>

      {/* ---------- Sidebar ---------- */}
      <aside className="w-full md:w-80 space-y-5">
        {/* Mobile: compact picker */}
        <div className="md:hidden">
          <label htmlFor="resume-select" className="block text-base font-semibold mb-1">
            Choose resume version
          </label>
          <select
            id="resume-select"
            value={selectedResumeIdx}
            onChange={e => pickResume(Number(e.target.value))}
            className="w-full p-3 text-base rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] text-[var(--text-primary)]"
          >
            {resumes.map((resume, idx) => (
              <option key={resume._id} value={idx}>
                {resume.name}
                {resume.versionName ? ` (${resume.versionName})` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop: list */}
        <div className={`hidden md:block ${cardClass}`}>
          <CardHeader>All Resumes</CardHeader>
          <div className="p-3 space-y-2">
            {resumes.map((resume, idx) => (
              <button
                key={resume._id}
                onClick={() => pickResume(idx)}
                aria-current={idx === selectedResumeIdx}
                className={`w-full text-left px-4 py-3 rounded-lg text-base font-semibold border-2 transition ${
                  idx === selectedResumeIdx
                    ? "bg-[var(--primary-dark)] border-[var(--primary-dark)] text-white"
                    : "bg-[var(--background-default)] border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--primary-main)]"
                }`}
              >
                {resume.name}
                {resume.versionName && (
                  <span className="block text-sm font-normal opacity-90">
                    {resume.versionName}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className={cardClass}>
          <CardHeader>Resume Info</CardHeader>
          <div className="p-4 space-y-3">
            <InfoRow label="Name">{selectedResume.name}</InfoRow>
            {selectedResume.versionName && (
              <InfoRow label="Version">{selectedResume.versionName}</InfoRow>
            )}
            {selectedResume.forWhichPost && (
              <InfoRow label="Post for">{selectedResume.forWhichPost}</InfoRow>
            )}
            {selectedResume.summary && (
              <InfoRow label="Summary">{selectedResume.summary}</InfoRow>
            )}
            {selectedResume.updatedAt && (
              <InfoRow label="Last updated">{formatDate(selectedResume.updatedAt)}</InfoRow>
            )}

            <div className="pt-3 border-t border-[var(--border-color)]">
              <p className="text-base font-semibold mb-2">Download</p>
              <div className="flex flex-wrap gap-2">
                {pdfDownloadUrl && (
                  <a href={pdfDownloadUrl} download className={`${btnBase} bg-red-600 text-white hover:bg-red-700`}>
                    PDF
                  </a>
                )}
                {docxDownloadUrl && (
                  <a
                    href={docxDownloadUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${btnBase} bg-blue-700 text-white hover:bg-blue-800`}
                  >
                    DOCX
                  </a>
                )}
                {selectedResume.videoFile?.url && (
                  <a
                    href={selectedResume.videoFile.url}
                    download
                    className={`${btnBase} bg-purple-700 text-white hover:bg-purple-800`}
                  >
                    Video
                  </a>
                )}
                {selectedResume.htmlFile?.url && (
                  <a
                    href={selectedResume.htmlFile.url}
                    download
                    className={`${btnBase} bg-green-700 text-white hover:bg-green-800`}
                  >
                    HTML
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="flex-1 min-w-0">
        {pdfDownloadUrl && (
          <div className="mb-4">
            <a
              href={pdfDownloadUrl}
              download
              className={`${btnBase} px-6 py-3 text-lg bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800`}
            >
              Download Resume (PDF)
            </a>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="Resume formats">
          {availableTabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={currentTab === tab.id}
              onClick={() => setPickedTab(tab.id)}
              className={`px-5 py-2.5 rounded-lg text-base md:text-lg font-semibold border-2 transition ${
                currentTab === tab.id
                  ? "bg-[var(--primary-dark)] border-[var(--primary-dark)] text-white shadow-lg"
                  : "bg-[var(--background-paper)] border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--primary-main)]"
              }`}
            >
              {tab.title}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={cardClass}>
          {currentTab === "pdf" && (
            <PdfViewer
              key={selectedResume.pdfFile.url}
              url={selectedResume.pdfFile.url}
              downloadUrl={pdfDownloadUrl}
            />
          )}

          {currentTab === "html" && (
            <>
              <div className="flex flex-wrap gap-2 justify-end p-3 border-b border-[var(--border-color)]">
                <a
                  href={selectedResume.htmlFile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btnBase} bg-[var(--primary-dark)] text-white`}
                >
                  View HTML
                </a>
              </div>
              <iframe
                src={selectedResume.htmlFile.url}
                sandbox="allow-same-origin allow-scripts allow-popups"
                className="w-full h-[800px] bg-white"
                title="HTML Resume"
              />
            </>
          )}

          {currentTab === "docx" && (
            <>
              <div className="flex flex-wrap gap-2 justify-end p-3 border-b border-[var(--border-color)]">
                <a
                  href={selectedResume.docxFile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btnBase} bg-[var(--primary-dark)] text-white`}
                >
                  View DOCX
                </a>
                {docxDownloadUrl && (
                  <a href={docxDownloadUrl} download className={`${btnBase} bg-blue-700 text-white`}>
                    Download DOCX
                  </a>
                )}
              </div>
              <div className="h-[800px] overflow-auto bg-white text-gray-900 dark:bg-slate-900 dark:text-gray-100 text-base">
                <DocxViewer url={selectedResume.docxFile.url} className="h-full" />
              </div>
            </>
          )}

          {currentTab === "video" && (
            <video src={selectedResume.videoFile.url} controls className="w-full bg-black" />
          )}

          {currentTab === "text" && (
            <div className="p-6 bg-white text-gray-900 dark:bg-slate-900 dark:text-gray-100 text-lg leading-relaxed">
              <TinyMCEViewer content={selectedResume.textContent} />
            </div>
          )}

          {!currentTab && (
            <p className="p-8 text-center text-lg text-[var(--text-secondary)]">
              No file is available for this resume yet.
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResumeViewer;
