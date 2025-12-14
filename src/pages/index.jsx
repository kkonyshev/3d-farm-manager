import Layout from "./Layout.jsx";

import Printers from "./Printers";

import ElectricityCosts from "./ElectricityCosts";

import Materials from "./Materials";

import Stock from "./Stock";

import Projects from "./Projects";

import Analytics from "./Analytics";

import Account from "./Account";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Printers: Printers,
    
    ElectricityCosts: ElectricityCosts,
    
    Materials: Materials,
    
    Stock: Stock,
    
    Projects: Projects,
    
    Analytics: Analytics,
    
    Account: Account,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Printers />} />
                
                
                <Route path="/Printers" element={<Printers />} />
                
                <Route path="/ElectricityCosts" element={<ElectricityCosts />} />
                
                <Route path="/Materials" element={<Materials />} />
                
                <Route path="/Stock" element={<Stock />} />
                
                <Route path="/Projects" element={<Projects />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/Account" element={<Account />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}