import { useEffect, useMemo, useState } from 'react';
import TableHead from './TableHead.js';
import TableBody from './TableBody.js';
import Filter, { initialFilters } from './Filter.js';
import SortPanel from './SortPanel.js';
import ChartForm, { initialChartConfig } from './ChartForm.js';
import Charts from './Charts.js';

const emptySortRules = [
  { field: '', direction: 'asc' },
  { field: '', direction: 'asc' },
  { field: '', direction: 'asc' }
];

const getSortValue = (row, field) => row[field];

const compareValues = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }

  return String(a).localeCompare(String(b), 'ru', { numeric: true, sensitivity: 'base' });
};

const includesText = (value, filterValue) => (
  String(value).toLowerCase().includes(filterValue.trim().toLowerCase())
);

const Table = ({ data, amountRows = 10, usePagination = true }) => {
  const [activePage, setActivePage] = useState(1);
  const [filters, setFilters] = useState(initialFilters);
  const [sortRules, setSortRules] = useState(emptySortRules);
  const [chartConfig, setChartConfig] = useState(initialChartConfig);

  const fields = Object.keys(data[0]);

  const filteredData = useMemo(() => {
    return data.filter((artist) => {
      const ageFrom = filters.ageFrom === '' ? -Infinity : Number(filters.ageFrom);
      const ageTo = filters.ageTo === '' ? Infinity : Number(filters.ageTo);
      const age = Number(artist['Возраст']);

      return includesText(artist['Имя артиста'], filters.artistName)
        && age >= ageFrom
        && age <= ageTo
        && includesText(artist['Жанры'], filters.genres)
        && includesText(artist['Популярные песни'], filters.songs);
    });
  }, [data, filters]);

  const sortedData = useMemo(() => {
    const activeRules = sortRules.filter((rule) => rule.field !== '');
    const result = [...filteredData];

    result.sort((first, second) => {
      for (const rule of activeRules) {
        const firstValue = getSortValue(first, rule.field);
        const secondValue = getSortValue(second, rule.field);
        const compare = compareValues(firstValue, secondValue);

        if (compare !== 0) {
          return rule.direction === 'asc' ? compare : -compare;
        }
      }

      return 0;
    });

    return result;
  }, [filteredData, sortRules]);

  useEffect(() => {
    setActivePage(1);
  }, [filters, sortRules]);

  const pageCount = Math.max(1, Math.ceil(sortedData.length / Number(amountRows)));
  const startIndex = (activePage - 1) * Number(amountRows);
  const currentRows = usePagination
    ? sortedData.slice(startIndex, startIndex + Number(amountRows))
    : sortedData;

  const resetFilters = () => setFilters(initialFilters);
  const resetSort = () => setSortRules(emptySortRules);

  return (
    <>
      <Filter filters={filters} setFilters={setFilters} resetFilters={resetFilters} />
      <SortPanel fields={fields} sortRules={sortRules} setSortRules={setSortRules} resetSort={resetSort} />
      <ChartForm config={chartConfig} setConfig={setChartConfig} />

      <table border="1" width="100%">
        <TableHead head={fields} />
        <TableBody body={currentRows} />
      </table>

      {usePagination && (
        <div className="pagination">
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <span
              key={page}
              className={page === activePage ? 'page-number active' : 'page-number'}
              onClick={() => setActivePage(page)}
            >
              {page}
            </span>
          ))}
        </div>
      )}

      {chartConfig.visible && (
        <Charts data={filteredData} config={chartConfig} />
      )}
    </>
  );
};

export default Table;
