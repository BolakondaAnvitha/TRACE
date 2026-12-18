import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import LandingPage from "./pages/Landingpage";
import Dashboard from "./pages/Dashboard";
import SearchingPage from "./pages/Searching";
import LinearSearchPage from "./pages/Linearsearchpage";
import BinarySearchPage from "./pages/Binarysearchpage";
import SortingPage from "./pages/Sorting";
import BubblesortPage from "./pages/Bubblesort";
import SelectionsortPage from "./pages/Selectionsort";
import InsertionSortPage from "./pages/Insertionsort";
import GraphPage from "./pages/GraphPage";
import BFSPage from "./pages/BFS";
import DFSPage from "./pages/DFS";
import GraphBuilder from "./pages/GraphBuilder";



function TopicPage() {
  const location = useLocation();

  const titles: Record<string, string> = {
    "/searching": "Searching Algorithms",
    "/sorting": "Sorting Algorithms",
    "/graph": "Graph Algorithms",
  };

  return (
    <div style={{ padding: "50px", color: "white" }}>
      <h1>{titles[location.pathname]}</h1>
      <p>Interactive algorithms coming next.</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/searching" element={<SearchingPage />} />
        <Route path="/searching/linear-search" element={<LinearSearchPage />} />
        <Route path="/searching/binary-search" element={<BinarySearchPage />} />
        <Route path="/sorting" element={<SortingPage />} />
        <Route path="/sorting/bubble-sort" element={<BubblesortPage />} />
        <Route path="/sorting/selection-sort" element={<SelectionsortPage />} />
        <Route path="/sorting/insertion-sort" element={<InsertionSortPage />} />
        <Route path="/graph" element={<GraphPage />} />
        <Route path="/graph/bfs" element={<BFSPage />} />
        <Route path="/graph/dfs" element={<DFSPage />} />
        <Route path="/graph/graph-builder" element={<GraphBuilder />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;