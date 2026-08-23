import './App.css';
import HeaderAppBar from './Components/HeaderAppBar';
import SocietyGrid from './Components/SocietyGrid';
import { useState } from 'react';


function App() {
    const [isSocietyDetails, setIsSocietyDetails] = useState(false);
    const [isManager, setIsManager] = useState(() => Boolean(localStorage.getItem('authToken')));
    const [homeKey, setHomeKey] = useState(0);
    const [sessionKey, setSessionKey] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    const handleLogoClick = () => {
        setIsSocietyDetails(false);
        setHomeKey((currentKey) => currentKey + 1);
    };

    const handleManagerLogin = () => {
        setIsManager(true);
        setSearchTerm('');
        setSessionKey((currentKey) => currentKey + 1);
    };
    
    return (
        <>
            <HeaderAppBar
                key={`header-${sessionKey}`}
                hideSearch={isSocietyDetails}
                isManager={isManager}
                onManagerLogin={handleManagerLogin}
                onLogout={() => {
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('managerInfo');
                    setIsManager(false);
                    setSessionKey((currentKey) => currentKey + 1);
                }}
                onLogoClick={handleLogoClick}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />
            <SocietyGrid
                key={`${homeKey}-${sessionKey}`}
                onDetailsViewChange={setIsSocietyDetails}
                isManager={isManager}
                searchTerm={searchTerm}
            />
        </>
    );

}

export default App;