import { useState } from 'react';

const DocumentPreview = ({ documentUrl, documentType, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const isImage = documentUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);
  const isPdf = documentUrl?.match(/\.pdf$/i);

  const handleLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    setLoading(false);
    setError(true);
  };

  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-4 bg-gray-800">
        <h3 className="text-white font-medium">{documentType || 'Document Preview'}</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="relative" style={{ minHeight: '400px' }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-white">Loading...</div>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-red-400">Failed to load document</div>
          </div>
        )}
        
        {isImage && (
          <img
            src={documentUrl}
            alt={documentType}
            className="w-full h-auto"
            onLoad={handleLoad}
            onError={handleError}
          />
        )}
        
        {isPdf && (
          <iframe
            src={documentUrl}
            className="w-full h-[600px]"
            onLoad={handleLoad}
            onError={handleError}
            title="PDF Preview"
          />
        )}
        
        {!isImage && !isPdf && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-white text-center">
              <svg className="h-16 w-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>Unsupported file format</p>
              <a
                href={documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Download File
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentPreview;
