import './App.css';
import HeaderAppBar from './Components/HeaderAppBar';
import SocietyGrid from './Components/SocietyGrid';
import { useState } from 'react';


function App() {
    const [isSocietyDetails, setIsSocietyDetails] = useState(false);
    const [isManager, setIsManager] = useState(() => Boolean(localStorage.getItem('authToken')));
    const [homeKey, setHomeKey] = useState(0);
    const [sessionKey, setSessionKey] = useState(0);

    const handleLogoClick = () => {
        setIsSocietyDetails(false);
        setHomeKey((currentKey) => currentKey + 1);
    };
    
    return (
        <>
            <HeaderAppBar
                key={`header-${sessionKey}`}
                hideSearch={isSocietyDetails}
                isManager={isManager}
                onManagerLogin={() => setIsManager(true)}
                onLogout={() => {
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('managerInfo');
                    setIsManager(false);
                    setSessionKey((currentKey) => currentKey + 1);
                }}
                onLogoClick={handleLogoClick}
            />
            <SocietyGrid
                key={`${homeKey}-${sessionKey}`}
                onDetailsViewChange={setIsSocietyDetails}
                isManager={isManager}
            />
        </>
    );

}

export default App;