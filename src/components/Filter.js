export const initialFilters = {
  artistName: '',
  ageFrom: '',
  ageTo: '',
  genres: '',
  songs: ''
};

const Filter = ({ filters, setFilters, resetFilters }) => {
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters({ ...filters, [name]: value });
  };

  return (
    <fieldset>
      <legend>Фильтры для поиска</legend>

      <label>
        Имя артиста:
        <input name="artistName" type="text" value={filters.artistName} onChange={handleChange} />
      </label>
      <br />

      <label>
        Возраст от:
        <input name="ageFrom" type="number" value={filters.ageFrom} onChange={handleChange} />
      </label>
      <br />

      <label>
        Возраст до:
        <input name="ageTo" type="number" value={filters.ageTo} onChange={handleChange} />
      </label>
      <br />

      <label>
        Жанры:
        <input name="genres" type="text" value={filters.genres} onChange={handleChange} />
      </label>
      <br />

      <label>
        Популярные песни:
        <input name="songs" type="text" value={filters.songs} onChange={handleChange} />
      </label>
      <br />

      <input type="button" value="Очистить фильтр" onClick={resetFilters} />
    </fieldset>
  );
};

export default Filter;
