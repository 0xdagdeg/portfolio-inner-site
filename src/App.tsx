import './App.css';
import { HashRouter } from 'react-router-dom';
import Desktop from './components/os/Desktop';

function App() {
    return (
        <div className="App">
            <HashRouter>
                <Desktop />
            </HashRouter>
        </div>
    );
}

export default App;
