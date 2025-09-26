import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  User, Settings, LogOut, HelpCircle, Shield, 
  Download, Upload, Trash2, Key 
} from "lucide-react";

interface AccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AccountMenu({ isOpen, onClose }: AccountMenuProps) {
  const { user } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen) return null;

  const handleLogout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout');
      // Redirect to home page after successful logout
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
      // Still redirect even if logout fails
      window.location.href = '/';
    }
  };

  const handleExportData = () => {
    // Export user data as JSON
    const userData = {
      profile: user,
      exportDate: new Date().toISOString(),
      conversations: [] // Would fetch from API
    };
    
    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gladgpt-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onClose();
  };

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    try {
      const response = await fetch('/api/user/delete', {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (response.ok) {
        window.location.href = '/';
      } else {
        alert('Failed to delete account. Please try again.');
      }
    } catch (error) {
      alert('Error deleting account. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-start p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl w-80 mb-16 ml-4">
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.firstName?.[0] || user?.email?.[0] || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || 'User'
                }
              </p>
              <p className="text-xs text-gray-400 truncate">
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="p-2">
          <div className="space-y-1">
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
              <User className="w-4 h-4" />
              <span>Profile Settings</span>
            </button>

            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
              <Key className="w-4 h-4" />
              <span>API Keys</span>
            </button>

            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
              <Shield className="w-4 h-4" />
              <span>Privacy & Security</span>
            </button>

            <div className="border-t border-gray-700 my-2"></div>

            <button 
              onClick={handleExportData}
              className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Data</span>
            </button>

            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
              <Upload className="w-4 h-4" />
              <span>Import Data</span>
            </button>

            <div className="border-t border-gray-700 my-2"></div>

            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
              <HelpCircle className="w-4 h-4" />
              <span>Help & Support</span>
            </button>

            <div className="border-t border-gray-700 my-2"></div>

            <button 
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>

            <button 
              onClick={handleDeleteAccount}
              className={cn(
                "w-full flex items-center space-x-3 px-3 py-2 text-sm rounded-lg transition-colors",
                showDeleteConfirm 
                  ? "text-red-400 bg-red-900/20 hover:bg-red-900/30" 
                  : "text-red-400 hover:bg-red-900/20"
              )}
            >
              <Trash2 className="w-4 h-4" />
              <span>{showDeleteConfirm ? "Confirm Delete Account" : "Delete Account"}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700">
          <button 
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
          >
            Close
          </button>
        </div>
      </div>

      {/* Backdrop */}
      <div 
        className="fixed inset-0 -z-10" 
        onClick={onClose}
      />
    </div>
  );
}
