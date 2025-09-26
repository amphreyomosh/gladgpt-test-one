import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { X, Monitor, Moon, Sun, Zap, Brain, Crown, Bot } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Theme = "light" | "dark" | "system";
type DefaultAIMode = "fast" | "auto" | "expert" | "heavy";

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [defaultAIMode, setDefaultAIMode] = useState<DefaultAIMode>("fast");
  const [showTypingIndicator, setShowTypingIndicator] = useState(true);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('gladgpt-settings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setTheme(settings.theme || "dark");
        setDefaultAIMode(settings.defaultAIMode || "fast");
        setShowTypingIndicator(settings.showTypingIndicator !== false);
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
  }, []);

  // Apply theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      if (systemTheme === 'dark') {
        root.classList.add('dark');
      }
    } else if (theme === 'dark') {
      root.classList.add('dark');
    }
    // For 'light', we don't add any class since light is the default
  }, [theme]);

  if (!isOpen) return null;

  const handleSave = () => {
    // Save settings to localStorage or API
    const settings = {
      theme,
      defaultAIMode,
      showTypingIndicator
    };
    localStorage.setItem('gladgpt-settings', JSON.stringify(settings));
    onClose();
  };

  const aiModes = [
    { id: "fast" as DefaultAIMode, label: "Fast", icon: Zap, description: "Quick responses" },
    { id: "auto" as DefaultAIMode, label: "Auto", icon: Bot, description: "Chooses best mode" },
    { id: "expert" as DefaultAIMode, label: "Expert", icon: Brain, description: "Thinks hard" },
    { id: "heavy" as DefaultAIMode, label: "Heavy", icon: Crown, description: "Team of experts" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Theme Settings */}
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Appearance</h3>
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">Theme</label>
              <div className="flex space-x-2">
                {[
                  { id: "light" as Theme, label: "Light", icon: Sun },
                  { id: "dark" as Theme, label: "Dark", icon: Moon },
                  { id: "system" as Theme, label: "System", icon: Monitor },
                ].map((themeOption) => {
                  const Icon = themeOption.icon;
                  return (
                    <button
                      key={themeOption.id}
                      onClick={() => setTheme(themeOption.id)}
                      className={cn(
                        "flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors",
                        theme === themeOption.id
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{themeOption.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Settings */}
          <div>
            <h3 className="text-lg font-medium text-white mb-3">AI Behavior</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 block">Default AI Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {aiModes.map((mode) => {
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setDefaultAIMode(mode.id)}
                        className={cn(
                          "flex items-center space-x-2 p-3 rounded-lg border transition-colors text-left",
                          defaultAIMode === mode.id
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <div>
                          <div className="font-medium">{mode.label}</div>
                          <div className="text-xs opacity-75">{mode.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Chat Settings */}
          <div>
            <h3 className="text-lg font-medium text-white mb-3">Chat Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={showTypingIndicator}
                  onChange={(e) => setShowTypingIndicator(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <div>
                  <div className="text-sm font-medium text-gray-300">Show typing indicator</div>
                  <div className="text-xs text-gray-500">Display when AI is generating response</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-700">
          <Button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
