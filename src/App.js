import './CSS/App.css';
import artists from './data.js';
import Table from './components/Table.js';

function App() {
  return (
    <div className="App">
      <h1>Артисты</h1>
      <Table data={artists} amountRows="10" usePagination={true} />
    </div>
  );
}

export default App;
