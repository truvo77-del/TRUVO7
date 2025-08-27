
import React from 'react';
import { UserData } from '../types';
import { Card, Button } from './common/UI';
import { UserIcon, ShieldIcon, SettingsIcon, FileTextIcon } from './common/Icons';

interface ProfileProps {
    userData: UserData;
    onUpdateUserData: (updates: Partial<UserData>) => void;
}

const ProfileOption: React.FC<{
    icon: React.FC<{className?:string}>;
    title: string;
    subtitle: string;
    onClick?: () => void;
}> = ({ icon: Icon, title, subtitle, onClick }) => (
    <div onClick={onClick} className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
        <div className="p-3 bg-gray-100 rounded-lg mr-4">
            <Icon className="w-6 h-6 text-gray-500"/>
        </div>
        <div>
            <p className="font-semibold text-dark-text">{title}</p>
            <p className="text-sm text-medium-text">{subtitle}</p>
        </div>
    </div>
);


const Profile: React.FC<ProfileProps> = ({ userData, onUpdateUserData }) => {
    return (
        <div className="animate-fadeInUp space-y-6 pb-6">
             <h1 className="text-3xl font-bold text-dark-text">Profile & Settings</h1>
            <Card>
                <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-truvo-green to-truvo-blue flex items-center justify-center text-white shadow-lg">
                        <UserIcon className="w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-dark-text">{userData.name}</h2>
                        <p className="text-sm text-medium-text">{userData.email || 'guest@truvo.app'}</p>
                        <p className="text-xs font-semibold uppercase tracking-wider text-green-600 bg-green-100 px-2 py-0.5 rounded-full inline-block mt-1">{userData.accountType || 'Standard'} Account</p>
                    </div>
                </div>
            </Card>

            <Card className="!p-2">
                 <ProfileOption 
                    icon={UserIcon} 
                    title="Account Information" 
                    subtitle="Update your name, email, and phone" 
                    onClick={() => alert("Feature coming soon!")}
                />
                 <ProfileOption 
                    icon={ShieldIcon} 
                    title="Security" 
                    subtitle="Change password and manage 2FA" 
                    onClick={() => alert("Feature coming soon!")}
                />
                 <ProfileOption 
                    icon={FileTextIcon}
                    title="Notifications" 
                    subtitle="Manage your alert preferences" 
                    onClick={() => alert("Feature coming soon!")}
                />
                  <ProfileOption 
                    icon={SettingsIcon} 
                    title="App Settings" 
                    subtitle="Customize your app experience" 
                    onClick={() => alert("Feature coming soon!")}
                />
            </Card>
             <Card>
                <h3 className="font-bold text-lg mb-2">Need Help?</h3>
                <p className="text-sm text-medium-text mb-3">Our support team is here to assist you with any questions or issues.</p>
                <Button variant="ghost" className="w-full">Contact Support</Button>
            </Card>
        </div>
    );
};

export default Profile;
