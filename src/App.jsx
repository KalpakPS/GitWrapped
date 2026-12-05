import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';
import Compare from './pages/Compare';
import GitHubWrapped from './pages/GitHubWrapped';
import Battle from './pages/Battle';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/github-wrapped" element={<GitHubWrapped />} />
        <Route path="/battle" element={<Battle />} />
        <Route path="/results/:username" element={<Results />} />
        <Route path="/compare/:user1/:user2" element={<Compare />} />
      </Routes>
    </Router>
  );
}

export default App;
