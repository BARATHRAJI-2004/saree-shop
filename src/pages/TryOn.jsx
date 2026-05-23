import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Webcam from 'react-webcam';
import { FiCamera, FiUpload, FiDownload, FiImage, FiLoader } from 'react-icons/fi';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { getSarees, getSareeById } from '../utils/storage';
import './TryOn.css';

const videoConstraints = {
  width: 640,
  height: 480,
  facingMode: 'user',
};

export default function TryOn() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState('camera'); // 'camera' | 'upload'
  const [allSarees, setAllSarees] = useState([]);
  const [selectedSaree, setSelectedSaree] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  
  // AI State
  const [detector, setDetector] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(true);

  // Refs
  const webcamRef = useRef(null);
  const imageElementRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const requestRef = useRef(null);
  const preloadedImages = useRef({}); // Cache saree images

  // Initialize TensorFlow and PoseDetection
  useEffect(() => {
    async function initModel() {
      setIsModelLoading(true);
      try {
        await tf.ready();
        const model = poseDetection.SupportedModels.MoveNet;
        const detectorConfig = { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING };
        const newDetector = await poseDetection.createDetector(model, detectorConfig);
        setDetector(newDetector);
      } catch (error) {
        console.error("Error loading pose detection model:", error);
      } finally {
        setIsModelLoading(false);
      }
    }
    initModel();
    return () => {
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Load initial sarees
  useEffect(() => {
    const sarees = getSarees();
    setAllSarees(sarees);

    const sareeId = searchParams.get('saree');
    if (sareeId) {
      const saree = getSareeById(sareeId);
      if (saree) setSelectedSaree(saree);
      else if (sarees.length > 0) setSelectedSaree(sarees[0]);
    } else if (sarees.length > 0) {
      setSelectedSaree(sarees[0]);
    }
  }, [searchParams]);

  // Preload Saree Image
  useEffect(() => {
    if (selectedSaree && !preloadedImages.current[selectedSaree.image]) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = selectedSaree.image;
      img.onload = () => {
        preloadedImages.current[selectedSaree.image] = img;
      };
    }
  }, [selectedSaree]);

  // Main Canvas Render Loop
  const drawFrame = useCallback(async () => {
    if (!canvasRef.current || !detector || capturedImage) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set fixed canvas rendering size to match webcam constraint for consistency
    canvas.width = 640;
    canvas.height = 480;
    
    let sourceElement = null;
    let isMirrored = false;
    
    if (mode === 'camera' && webcamRef.current?.video?.readyState === 4) {
      sourceElement = webcamRef.current.video;
      isMirrored = true;
    } else if (mode === 'upload' && uploadedImage && imageElementRef.current?.complete) {
      sourceElement = imageElementRef.current;
    }
    
    if (sourceElement) {
       // Fill background black
       ctx.fillStyle = '#000';
       ctx.fillRect(0, 0, canvas.width, canvas.height);

       // Calculate object-fit contain dimensions to draw source on canvas
       const srcWidth = sourceElement.videoWidth || sourceElement.naturalWidth;
       const srcHeight = sourceElement.videoHeight || sourceElement.naturalHeight;
       const ratio = Math.min(canvas.width / srcWidth, canvas.height / srcHeight);
       const drawWidth = srcWidth * ratio;
       const drawHeight = srcHeight * ratio;
       const drawX = (canvas.width - drawWidth) / 2;
       const drawY = (canvas.height - drawHeight) / 2;
       
       ctx.save();
       if (isMirrored) {
         ctx.translate(canvas.width, 0);
         ctx.scale(-1, 1);
       }
       ctx.drawImage(sourceElement, isMirrored ? -drawX - drawWidth : drawX, drawY, drawWidth, drawHeight);
       ctx.restore();
       
       // Run Pose Detection directly on the canvas image data so coordinates match 1:1
       try {
         const poses = await detector.estimatePoses(canvas, { maxPoses: 1, flipHorizontal: false });
         if (poses.length > 0) {
            const pose = poses[0];
            const leftShoulder = pose.keypoints.find(k => k.name === 'left_shoulder');
            const rightShoulder = pose.keypoints.find(k => k.name === 'right_shoulder');
            
            // If we detect shoulders with high confidence, overlay the saree
            if (leftShoulder?.score > 0.3 && rightShoulder?.score > 0.3 && selectedSaree) {
               const sareeImg = preloadedImages.current[selectedSaree.image];
               if (sareeImg) {
                  // Calculate dynamic width and height based on shoulder span
                  const shoulderDistance = Math.abs(rightShoulder.x - leftShoulder.x);
                  const scale = shoulderDistance / 100; // Base reference
                  const baseWidth = 300; 
                  
                  const width = baseWidth * scale * 1.5;
                  const height = width * 1.5;
                  
                  // Center between shoulders
                  const cx = (leftShoulder.x + rightShoulder.x) / 2;
                  const cy = (leftShoulder.y + rightShoulder.y) / 2;
                  
                  const x = cx - (width / 2);
                  const y = cy; // Anchor top near neck
                  
                  ctx.globalAlpha = 0.85;
                  ctx.drawImage(sareeImg, x, y, width, height);
                  ctx.globalAlpha = 1.0;
               }
            }
         }
       } catch(err) {
         // Silently handle occasional TF JS errors during high-speed loops
       }
    }
    
    // Continue loop if camera
    if (mode === 'camera' && !capturedImage) {
      requestRef.current = requestAnimationFrame(drawFrame);
    }
  }, [detector, mode, uploadedImage, selectedSaree, capturedImage]);

  // Handle loop start/stop
  useEffect(() => {
    cancelAnimationFrame(requestRef.current);
    if (!capturedImage) {
       if (mode === 'camera') {
         requestRef.current = requestAnimationFrame(drawFrame);
       } else if (mode === 'upload' && uploadedImage) {
         // Give image a tiny bit of time to decode into DOM before drawing
         setTimeout(() => { requestRef.current = requestAnimationFrame(drawFrame); }, 50);
       }
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [mode, uploadedImage, selectedSaree, drawFrame, capturedImage]);

  const captureScreenshot = () => {
    if (canvasRef.current) {
      setCapturedImage(canvasRef.current.toDataURL('image/png'));
    }
  };

  const downloadImage = () => {
    if (!capturedImage) return;
    const link = document.createElement('a');
    link.download = `sri-lakshmi-tryon-${Date.now()}.png`;
    link.href = capturedImage;
    link.click();
  };

  const handleFileUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target.result);
    };
    reader.readAsDataURL(file);
    setCapturedImage(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
  };

  return (
    <div className="tryon-page">
      <div className="tryon-header">
        <span className="tryon-header__tag">AI Powered</span>
        <h1 className="tryon-header__title">Virtual Try On</h1>
        <p className="tryon-header__desc">
          See how our beautiful sarees look on you instantly. The AI automatically fits the saree to your body!
        </p>
      </div>

      <div className="tryon-tabs">
        <button
          className={`tryon-tab ${mode === 'camera' ? 'tryon-tab--active' : ''}`}
          onClick={() => { setMode('camera'); setCapturedImage(null); }}
        >
          <FiCamera /> <span>Camera Mode</span>
        </button>
        <button
          className={`tryon-tab ${mode === 'upload' ? 'tryon-tab--active' : ''}`}
          onClick={() => { setMode('upload'); setCapturedImage(null); }}
        >
          <FiUpload /> <span>Upload Mode</span>
        </button>
      </div>

      <div className="tryon-content">
        <div className="tryon-preview-area">
          {isModelLoading && (
            <div className="ai-loading-overlay">
              <FiLoader className="ai-spinner" />
              <span>Loading AI Model...</span>
            </div>
          )}
          
          {capturedImage ? (
            <div className="tryon-captured">
              <img src={capturedImage} alt="Captured try-on" />
              <div className="tryon-captured__actions">
                <button className="tryon-btn tryon-btn--secondary" onClick={() => setCapturedImage(null)}>
                  ← Retake
                </button>
                <button className="tryon-btn tryon-btn--primary" onClick={downloadImage}>
                  <FiDownload /> Download
                </button>
              </div>
            </div>
          ) : (
            <div className={`tryon-camera-wrap ${mode === 'upload' && isDragging ? 'tryon-upload-wrap--dragging' : ''}`}
                 onDrop={mode === 'upload' ? handleDrop : undefined}
                 onDragOver={mode === 'upload' ? (e) => { e.preventDefault(); setIsDragging(true); } : undefined}
                 onDragLeave={mode === 'upload' ? () => setIsDragging(false) : undefined}>
              
              {/* Hidden sources */}
              {mode === 'camera' && (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  videoConstraints={videoConstraints}
                  style={{ display: 'none' }}
                  onUserMediaError={() => setCameraError(true)}
                />
              )}
              {mode === 'upload' && uploadedImage && (
                <img 
                  ref={imageElementRef} 
                  src={uploadedImage} 
                  alt="Hidden Source" 
                  style={{ display: 'none' }}
                  crossOrigin="anonymous" 
                />
              )}

              {/* Upload Placeholder if empty */}
              {mode === 'upload' && !uploadedImage && (
                 <div className="tryon-upload-placeholder" onClick={() => fileInputRef.current?.click()}>
                   <FiImage className="tryon-upload-placeholder__icon" />
                   <h3>Drop your photo here</h3>
                   <p>AI will auto-fit the saree to your body</p>
                 </div>
              )}

              {/* Main Canvas Renderer */}
              <canvas 
                ref={canvasRef} 
                className="tryon-main-canvas"
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'contain',
                  display: (mode === 'upload' && !uploadedImage) ? 'none' : 'block'
                }} 
              />
              
              {cameraError && mode === 'camera' && (
                <div className="tryon-camera-error">
                  <FiCamera />
                  <h3>Camera Not Available</h3>
                  <p>Please allow camera access or try Upload Mode.</p>
                </div>
              )}
              
              {mode === 'upload' && (
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e.target.files[0])} />
              )}
              {mode === 'upload' && uploadedImage && (
                <button className="tryon-change-photo" onClick={() => fileInputRef.current?.click()}>
                  Change Photo
                </button>
              )}
            </div>
          )}
        </div>

        <div className="tryon-controls">
          {!capturedImage && (
            <button className="tryon-capture-btn" onClick={captureScreenshot} disabled={isModelLoading || cameraError || (mode === 'upload' && !uploadedImage)}>
              <FiCamera />
              <span>Capture AI Screenshot</span>
            </button>
          )}

          {selectedSaree && (
            <div className="tryon-selected-info">
              <img src={selectedSaree.image} alt={selectedSaree.name} />
              <div>
                <h4>{selectedSaree.name}</h4>
                <p>₹{selectedSaree.price.toLocaleString('en-IN')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="tryon-selector">
        <h3 className="tryon-selector__title">Select a Saree to Try</h3>
        <div className="tryon-selector__strip">
          {allSarees.map(saree => (
            <button
              key={saree.id}
              className={`tryon-selector__item ${selectedSaree?.id === saree.id ? 'tryon-selector__item--active' : ''}`}
              onClick={() => { setSelectedSaree(saree); setCapturedImage(null); }}
            >
              <img src={saree.image} alt={saree.name} />
              <span className="tryon-selector__item-name">{saree.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
