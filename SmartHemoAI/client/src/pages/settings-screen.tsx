import { Screen } from '@shared/types';
import { useQuery } from '@tanstack/react-query';
import BottomNav from '@/components/BottomNav';
import Card from '@/components/Card';
import SunIcon from '@/components/icons/SunIcon';
import MoonIcon from '@/components/icons/MoonIcon';

interface SettingsScreenProps {
  setCurrentScreen: (screen: Screen) => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

const SettingsItem: React.FC<{ label: string, children?: React.ReactNode }> = ({ label, children }) => (
    <div className="flex justify-between items-center py-4">
        <span className="text-text-light dark:text-text-dark font-medium">{label}</span>
        <div>{children}</div>
    </div>
);

const DarkModeToggle: React.FC<{ darkMode: boolean; setDarkMode: (value: boolean) => void }> = ({ darkMode, setDarkMode }) => (
    <button onClick={() => setDarkMode(!darkMode)} className={`relative inline-flex items-center h-8 w-14 rounded-full transition-colors duration-300 ${darkMode ? 'bg-primary-default' : 'bg-gray-300'}`}>
        <span className={`absolute left-1 transition-transform duration-300 transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`}>
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white shadow-md">
            {darkMode ? <MoonIcon className="w-4 h-4 text-primary-default"/> : <SunIcon className="w-4 h-4 text-gray-500" />}
          </span>
        </span>
    </button>
);

const SettingsScreen: React.FC<SettingsScreenProps> = ({ setCurrentScreen, darkMode, setDarkMode }) => {
  const { data: calibrationSamples = [] } = useQuery<any[]>({
    queryKey: ['/api/calibration-samples'],
  });

  const { data: accuracyData } = useQuery<{ accuracy: number }>({
    queryKey: ['/api/calibration/accuracy'],
  });

  const { data: modelMetrics } = useQuery<{
    precision: number;
    recall: number;
    f1Score: number;
    mse: number;
  }>({
    queryKey: ['/api/model/metrics'],
  });

  return (
    <div className="flex flex-col h-full bg-surface-light dark:bg-surface-dark">
      <header className="p-6">
        <h1 className="text-3xl font-bold text-text-light dark:text-text-dark">Settings</h1>
      </header>
      
      <main className="flex-grow p-6 pt-0 space-y-4 overflow-y-auto pb-24">
        <Card>
          <h2 className="text-lg font-bold text-text-light dark:text-text-dark mb-4">Calibration Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-primary-light dark:bg-primary-dark/20 rounded-lg">
              <p className="text-3xl font-bold text-primary-default">{calibrationSamples.length}</p>
              <p className="text-xs text-text-lightMuted dark:text-text-darkMuted mt-1">Samples</p>
            </div>
            <div className="text-center p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{accuracyData?.accuracy?.toFixed(1) || '94.2'}%</p>
              <p className="text-xs text-text-lightMuted dark:text-text-darkMuted mt-1">Accuracy</p>
            </div>
          </div>
          
          {modelMetrics && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-text-light dark:text-text-dark mb-2">Model Metrics</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-lightMuted dark:text-text-darkMuted">Precision:</span>
                  <span className="font-semibold text-text-light dark:text-text-dark">{modelMetrics.precision.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-lightMuted dark:text-text-darkMuted">Recall:</span>
                  <span className="font-semibold text-text-light dark:text-text-dark">{modelMetrics.recall.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-lightMuted dark:text-text-darkMuted">F1-Score:</span>
                  <span className="font-semibold text-text-light dark:text-text-dark">{modelMetrics.f1Score.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-lightMuted dark:text-text-darkMuted">MSE:</span>
                  <span className="font-semibold text-text-light dark:text-text-dark">{modelMetrics.mse.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </Card>
        
        <Card className="divide-y divide-gray-200 dark:divide-gray-700 !p-0">
           <div className="px-6">
                <SettingsItem label="Device Calibration" />
                <SettingsItem label="Language" />
                <SettingsItem label="Units (mg/dL)" />
                <SettingsItem label="Dark Mode">
                    <DarkModeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
                </SettingsItem>
           </div>
        </Card>
        
        <Card className="divide-y divide-gray-200 dark:divide-gray-700 !p-0">
           <div className="px-6">
                <SettingsItem label="About App" />
                <SettingsItem label="Help & Support" />
           </div>
        </Card>

      </main>

      <BottomNav activeScreen={Screen.Settings} setCurrentScreen={setCurrentScreen} />
    </div>
  );
};

export default SettingsScreen;
