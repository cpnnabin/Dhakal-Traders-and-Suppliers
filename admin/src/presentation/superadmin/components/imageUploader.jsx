import React, { useEffect, useRef, useState } from 'react';

/**
 * Clean Blog-style single-click image uploader used across Website CMS & Inventory.
 * Selecting a file immediately validates and uploads it, showing live status.
 */
export default function ImageUploader({
  label = 'Upload Photo',
  value,
  onUpload,
  onUploaded,
  uploading = false,
  error,
  onError,
  accept = 'image/*',
  maxSizeMB = 5,
  showPreview = false,
}) {
  const [preview, setPreview] = useState(value || null);
  const [localError, setLocalError] = useState(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setPreview(value || null);
  }, [value]);

  const isWorking = uploading || busy;

  const handleSelect = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      const msg = 'Please select an image file (JPG, PNG, or WebP).';
      setLocalError(msg);
      if (onError) onError(msg);
      e.target.value = '';
      return;
    }
    if (f.size > maxSizeMB * 1024 * 1024) {
      const msg = `File must be under ${maxSizeMB} MB.`;
      setLocalError(msg);
      if (onError) onError(msg);
      e.target.value = '';
      return;
    }
    setLocalError(null);
    const localUrl = URL.createObjectURL(f);
    setPreview(localUrl);
    if (!onUpload) return;
    setBusy(true);
    try {
      const uploadedUrl = await onUpload(f);
      if (uploadedUrl) {
        setPreview(uploadedUrl);
        if (onUploaded) onUploaded(uploadedUrl);
      }
    } catch (err) {
      const msg = err?.message || 'Upload failed';
      setLocalError(msg);
      setPreview(value || null);
      if (onError) onError(msg);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="adm-uploader">
      {showPreview && preview && (
        <div className="adm-uploader-thumb">
          <img src={preview} alt={`${label} preview`} />
        </div>
      )}
      <div className="adm-uploader-row">
        <label className={`gss-btn gss-btn--cyan gss-btn--sm adm-uploader-btn${isWorking ? ' is-busy' : ''}`}>
          <span>{isWorking ? 'Uploading...' : `📷 ${label}`}</span>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            hidden
            disabled={isWorking}
            onChange={handleSelect}
          />
        </label>
        <span className="adm-uploader-hint">JPG, PNG, WebP · max {maxSizeMB} MB</span>
      </div>
      {(localError || error) && (
        <span className="adm-uploader-err">{localError || error}</span>
      )}
    </div>
  );
}
