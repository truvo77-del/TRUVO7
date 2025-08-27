import React, { useState, useEffect, useMemo } from 'react';
import { UserData, Asset, Liability } from '../types';
import { Card, Button } from './common/UI';
import { LightbulbIcon, PlusCircleIcon, BrainCircuitIcon, RefreshCwIcon, ASSET_ICON_MAP, TrendingUpIcon, TrendingDownIcon, FileTextIcon, CreditCardIcon, LandmarkIcon } from './common/Icons';
import { generateAssetOptimizationSuggestions } from '../services/geminiService';
import AddAssetModal from './common/AddAssetModal';
import AddLiabilityModal from './common/AddLiabilityModal';

const AssetListItem: React.FC<{ asset: Asset }> = ({ asset }) => {
    const Icon = ASSET_ICON_MAP[asset.type] || FileTextIcon;
    return (
        <div className="flex items-center p-2">
            <div className="p-3 bg-gray-100 rounded-xl mr-3"><Icon className="w-5 h-5 text-brand-primary" /></div>
            <div className="flex-grow">
                <p className="font-semibold text-dark-text text-sm">{asset.name}</p>
                <p className="text-xs text-light-text">{asset.type}</p>
            </div>
            <p className="font-bold text-md text-dark-text">₹{asset.currentValue.toLocaleString('en-IN')}</p>
        </div>
    );
};

const LIABILITY_ICON_MAP: { [key: string]: React.FC<{className?: string}> } = {
  'Credit Card': CreditCardIcon,
  'Loan': LandmarkIcon,
  'Mortgage': LandmarkIcon,
  'Other': FileTextIcon,
};

const LiabilityListItem: React.FC<{ liability: Liability }> = ({ liability }) => {
    const Icon = LIABILITY_ICON_MAP[liability.type] || FileTextIcon;
    return (
        <div className="flex items-center p-2">
            <div className="p-3 bg-red-50 rounded-xl mr-3"><Icon className="w-5 h-5 text-red-500" /></div>
            <div className="flex-grow">
                <p className="font-semibold text-dark-text text-sm">{liability.name}</p>
                <p className="text-xs text-light-text">{liability.type}</p>
            </div>
            <p className="font-bold text-md text-red-500">₹{liability.amount.toLocaleString('en-IN')}</p>
        </div>
    );
};

const AISuggestions: React.FC<{ suggestions: string[] | null, isLoading: boolean, onRefresh: () => void }> = ({ suggestions, isLoading, onRefresh }) => (
    <Card>
        <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-dark-text flex items-center"><BrainCircuitIcon className="w-5 h-5 mr-2 text-brand-secondary"/>AI Suggestions</h2>
            <Button variant="ghost" size="sm" onClick={onRefresh} disabled={isLoading}><RefreshCwIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}/></Button>
        </div>
        <div className="space-y-2">
            {isLoading ? <p className="text-sm text-medium-text">Analyzing portfolio...</p> : suggestions ? (
                suggestions.map((tip, index) => (
                    <div key={index} className="flex items-start gap-3 p-2 bg-blue-50 rounded-lg">
                        <LightbulbIcon className="w-4 h-4 text-brand-secondary flex-shrink-0 mt-0.5"/>
                        <p className="text-xs text-medium-text">{tip}</p>
                    </div>
                ))
            ) : <p className="text-sm text-medium-text">Could not fetch suggestions.</p>}
        </div>
    </Card>
);

const NetWorth: React.FC<{
    userData: UserData;
    onUpdateUserData: (updates: Partial<UserData>) => void;
}> = ({ userData, onUpdateUserData }) => {
    const [suggestions, setSuggestions] = useState<string[] | null>(null);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [isAddAssetModalOpen, setIsAddAssetModalOpen] = useState(false);
    const [isAddLiabilityModalOpen, setIsAddLiabilityModalOpen] = useState(false);
    const [hasCalculated, setHasCalculated] = useState(!!(userData.totalAssets > 0 || userData.totalDebt > 0));

    const assets = useMemo(() => userData.assets || [], [userData.assets]);
    const liabilities = useMemo(() => userData.liabilities || [], [userData.liabilities]);
    const netWorth = userData.totalAssets - userData.totalDebt;

    const fetchSuggestions = async () => {
        if (assets.length === 0) {
            setSuggestions(["Start by adding your first asset to get personalized optimization tips!"]);
            setIsLoadingSuggestions(false);
            return;
        }
        setIsLoadingSuggestions(true);
        const result = await generateAssetOptimizationSuggestions(assets);
        setSuggestions(result);
        setIsLoadingSuggestions(false);
    };

    useEffect(() => {
        if (hasCalculated) {
            fetchSuggestions();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [assets.length, hasCalculated]);

    const handleAddAsset = (asset: Omit<Asset, 'id'>) => {
        const newAsset: Asset = { ...asset, id: Date.now().toString() };
        const newAssets = [...assets, newAsset];
        onUpdateUserData({ assets: newAssets });
        setHasCalculated(false);
        setIsAddAssetModalOpen(false);
    };

    const handleAddLiability = (liability: Omit<Liability, 'id'>) => {
        const newLiability: Liability = { ...liability, id: Date.now().toString() };
        const newLiabilities = [...liabilities, newLiability];
        onUpdateUserData({ liabilities: newLiabilities });
        setHasCalculated(false);
        setIsAddLiabilityModalOpen(false);
    };

    const handleCalculateNetWorth = () => {
        const newTotalAssets = assets.reduce((sum, a) => sum + a.currentValue, 0);
        const newTotalDebt = liabilities.reduce((sum, l) => sum + l.amount, 0);
        onUpdateUserData({
            totalAssets: newTotalAssets,
            totalDebt: newTotalDebt,
        });
        setHasCalculated(true);
    };

    return (
        <div className="animate-fadeInUp space-y-5">
            <h1 className="text-3xl font-bold text-dark-text">Your Net Worth</h1>

            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 text-white p-5 shadow-2xl">
                <p className="text-md font-semibold text-gray-300">Total Net Worth</p>
                <p className="text-4xl font-extrabold my-1 animate-glow">
                    {hasCalculated ? `₹${netWorth.toLocaleString('en-IN')}` : 'Calculation Pending'}
                </p>
                {hasCalculated && (
                    <div className="flex justify-between mt-4 text-sm border-t border-white/20 pt-4">
                        <div className="text-left">
                            <p className="opacity-70 flex items-center gap-1.5"><TrendingUpIcon className="w-4 h-4"/> Assets</p>
                            <p className="font-bold text-truvo-green text-lg">₹{userData.totalAssets.toLocaleString('en-IN')}</p>
                        </div>
                         <div className="text-right">
                            <p className="opacity-70 flex items-center gap-1.5 justify-end"><TrendingDownIcon className="w-4 h-4"/> Liabilities</p>
                            <p className="font-bold text-red-500 text-lg">₹{userData.totalDebt.toLocaleString('en-IN')}</p>
                        </div>
                    </div>
                )}
            </Card>

            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-dark-text">Assets</h2>
                    <Button size="sm" onClick={() => setIsAddAssetModalOpen(true)}><PlusCircleIcon className="w-4 h-4 mr-1" />Add Asset</Button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 divide-y divide-gray-100">
                    {assets.length > 0 ? assets.map(asset => <AssetListItem key={asset.id} asset={asset} />) : (
                        <p className="text-center py-8 text-medium-text text-sm">Add your assets like stocks, real estate, etc.</p>
                    )}
                </div>
            </Card>
            
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-dark-text">Liabilities</h2>
                    <Button size="sm" onClick={() => setIsAddLiabilityModalOpen(true)}><PlusCircleIcon className="w-4 h-4 mr-1" />Add Liability</Button>
                </div>
                 <div className="space-y-2 max-h-60 overflow-y-auto pr-2 divide-y divide-gray-100">
                    {liabilities.length > 0 ? liabilities.map(liability => <LiabilityListItem key={liability.id} liability={liability} />) : (
                        <p className="text-center py-8 text-medium-text text-sm">Add your liabilities like loans, credit card debt, etc.</p>
                    )}
                </div>
            </Card>

            {(assets.length > 0 || liabilities.length > 0) && (
                 <Button size="lg" className="w-full" onClick={handleCalculateNetWorth}>
                    {hasCalculated ? 'Recalculate Net Worth' : 'Calculate Net Worth'}
                 </Button>
            )}

            {hasCalculated && <AISuggestions suggestions={suggestions} isLoading={isLoadingSuggestions} onRefresh={fetchSuggestions} />}

            <AddAssetModal
                isOpen={isAddAssetModalOpen}
                onClose={() => setIsAddAssetModalOpen(false)}
                onSave={handleAddAsset}
            />
            <AddLiabilityModal
                isOpen={isAddLiabilityModalOpen}
                onClose={() => setIsAddLiabilityModalOpen(false)}
                onSave={handleAddLiability}
            />
        </div>
    );
};

export default NetWorth;