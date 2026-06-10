const GROUP_FIELDS = [
  'Жанры',
  'Возрастной диапазон',
];

export const initialChartConfig = {
  chartType: 'bar',
  groupField: 'Жанры',
  valueField: 'count',
  visible: false,
};

const ChartForm = ({ config, setConfig }) => {
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setConfig((prevConfig) => ({
      ...prevConfig,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <fieldset className="chart-form">
      <legend>Настройка диаграммы</legend>

      <label>
        Показать диаграмму:
        <input
          type="checkbox"
          name="visible"
          checked={config.visible}
          onChange={handleChange}
        />
      </label>

      {config.visible && (
        <div className="chart-form-options">
          <label>
            Тип диаграммы:
            <select name="chartType" value={config.chartType} onChange={handleChange}>
              <option value="bar">Столбчатая</option>
              <option value="scatter">Точечная</option>
            </select>
          </label>
          <br />

          <label>
            Y:
            <select name="groupField" value={config.groupField} onChange={handleChange}>
              {GROUP_FIELDS.map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
          </label>
          <br />

          <label>
            X:
            <select name="valueField" value={config.valueField} onChange={handleChange}>
              <option value="count">Количество артистов</option>
              <option value="avgAge">Средний возраст</option>
            </select>
          </label>
        </div>
      )}
    </fieldset>
  );
};

export default ChartForm;
