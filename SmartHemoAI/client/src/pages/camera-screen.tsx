import { useState, useEffect } from 'react';
import { Screen } from '@shared/types';
import { useCamera } from '@/hooks/use-camera';
import { useColorAnalysis } from '@/hooks/use-color-analysis';
import FlashIcon from '@/components/icons/FlashIcon';
import GalleryIcon from '@/components/icons/GalleryIcon';
import SunIcon from '@/components/icons/SunIcon';

interface CameraScreenProps {
  setCurrentScreen: (screen: Screen) => void;
}

const LIGHT_CONDITIONS = ['LED', 'Daylight', 'Fluorescent', 'Incandescent'];

const CameraScreen: React.FC<CameraScreenProps> = ({ setCurrentScreen }) => {
  const [flashOn, setFlashOn] = useState(false);
  const [selectedLightCondition, setSelectedLightCondition] = useState('LED');
  const { videoRef, isStreaming, error, startCamera, captureImage } = useCamera();
  const { analyzeImage, isAnalyzing } = useColorAnalysis();

  useEffect(() => {
    startCamera();
  }, [startCamera]);

  const handleCapture = async () => {
    const captured = await captureImage();
    if (captured) {
      await analyzeImage(captured.imageData, selectedLightCondition);
      setCurrentScreen(Screen.Analysis);
    }
  };

  return (
    <div className="relative h-full w-full bg-black flex flex-col">
      <div className="absolute top-0 left-0 w-full p-4 bg-black bg-opacity-50 z-10">
        <h1 className="text-white text-xl font-bold text-center">Capture Test Strip</h1>
      </div>

      {error ? (
        <div className="flex-grow w-full h-full bg-gray-900 flex items-center justify-center">
          <div className="text-center p-6">
            <p className="text-red-400 mb-4">{error}</p>
            <button 
              onClick={startCamera}
              className="px-6 py-2 bg-primary-default text-white rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          className="flex-grow w-full h-full bg-gray-900 object-cover"
          playsInline
          muted
          autoPlay
        />
      )}

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-11/12 h-1/4 border-4 border-dashed border-white rounded-lg opacity-75">
          <div className="relative w-full h-full">
            <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary-default"></div>
            <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary-default"></div>
            <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary-default"></div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary-default"></div>
            {isStreaming && (
              <div className="absolute inset-0 flex items-center justify-center bg-green-500 bg-opacity-10">
                <div className="text-center">
                  <p className="text-white text-sm font-medium">Test Strip Detected</p>
                  <p className="text-green-400 text-xs">Ready to capture</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="absolute top-20 right-4 bg-black bg-opacity-60 rounded-lg p-2 z-10 space-y-2">
        {LIGHT_CONDITIONS.map((condition) => (
          <button
            key={condition}
            onClick={() => setSelectedLightCondition(condition)}
            className={`w-full px-3 py-2 rounded text-xs font-medium transition-colors ${
              selectedLightCondition === condition
                ? 'bg-primary-default text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {condition}
          </button>
        ))}
      </div>
      
      <div className="absolute bottom-0 left-0 w-full p-6 bg-black bg-opacity-50 z-10">
        <div className="flex items-center justify-around">
          <button className="p-3 bg-gray-700 bg-opacity-50 rounded-full text-white">
            <GalleryIcon />
          </button>
          <button 
            onClick={handleCapture}
            disabled={!isStreaming || isAnalyzing}
            className="w-20 h-20 bg-white rounded-full border-4 border-primary-light shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing && <div className="w-full h-full flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary-default border-t-transparent rounded-full animate-spin"></div></div>}
          </button>
          <div className="flex flex-col space-y-4">
            <button onClick={() => setFlashOn(!flashOn)} className="p-3 bg-gray-700 bg-opacity-50 rounded-full text-white">
              <FlashIcon on={flashOn} />
            </button>
            <button className="p-3 bg-gray-700 bg-opacity-50 rounded-full text-white">
              <SunIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraScreen;
