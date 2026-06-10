const VALUE_LABELS = {
  count: 'Количество артистов',
  avgAge: 'Средний возраст',
};

const Y_AXIS_LABELS = {
  count: 'Кол-во',
  avgAge: 'Возраст',
};

const AGE_GROUP_ORDER = ['до 40', '40–49', '50–59', '60–69', '70+'];

const getAgeGroup = (age) => {
  if (age < 40) return 'до 40';
  if (age < 50) return '40–49';
  if (age < 60) return '50–59';
  if (age < 70) return '60–69';
  return '70+';
};

const getGroupKeys = (artist, groupField) => {
  if (groupField === 'Возрастной диапазон') {
    return [getAgeGroup(Number(artist['Возраст']))];
  }

  if (groupField === 'Жанры') {
    return String(artist['Жанры'])
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean);
  }

  return [artist[groupField] ?? 'Н/Д'];
};

const sortGroups = (first, second, groupField) => {
  if (groupField === 'Возрастной диапазон') {
    return AGE_GROUP_ORDER.indexOf(first.name) - AGE_GROUP_ORDER.indexOf(second.name);
  }

  return String(first.name).localeCompare(String(second.name), 'ru');
};

const groupData = (data, groupField, valueField) => {
  const groups = {};

  data.forEach((artist) => {
    const age = Number(artist['Возраст']) || 0;
    const groupKeys = getGroupKeys(artist, groupField);

    groupKeys.forEach((key) => {
      if (!groups[key]) {
        groups[key] = { name: key, count: 0, ageSum: 0 };
      }

      groups[key].count += 1;
      groups[key].ageSum += age;
    });
  });

  return Object.values(groups)
    .sort((first, second) => sortGroups(first, second, groupField))
    .map((group, index) => ({
      name: group.name,
      x: index,
      value:
        valueField === 'avgAge'
          ? Math.round((group.ageSum / group.count) * 10) / 10
          : group.count,
    }));
};

const getArtistsWord = (amount) => {
  const lastDigit = amount % 10;
  const lastTwoDigits = amount % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'артистов';
  if (lastDigit === 1) return 'артист';
  if (lastDigit >= 2 && lastDigit <= 4) return 'артиста';
  return 'артистов';
};

const getTicks = (maxValue) => {
  if (maxValue <= 0) return [0];

  const ticks = [];
  const step = maxValue <= 5 ? 1 : Math.ceil(maxValue / 5);
  const top = Math.ceil(maxValue / step) * step;

  for (let value = 0; value <= top; value += step) {
    ticks.push(value);
  }

  return ticks;
};

const Charts = ({ data, config }) => {
  const { chartType, groupField, valueField } = config;

  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        Нет данных для построения диаграммы. Попробуйте изменить фильтры.
      </div>
    );
  }

  const chartData = groupData(data, groupField, valueField);
  const valueLabel = VALUE_LABELS[valueField];
  const yAxisLabel = Y_AXIS_LABELS[valueField];
  const title = chartType === 'bar' ? 'Столбчатая диаграмма' : 'Точечная диаграмма';

  const width = 900;
  const height = 430;
  const margin = { top: 28, right: 28, bottom: 115, left: 72 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const maxValue = Math.max(...chartData.map((item) => item.value), 1);
  const ticks = getTicks(maxValue);
  const yMax = ticks[ticks.length - 1] || maxValue;
  const groupWidth = innerWidth / Math.max(chartData.length, 1);
  const barWidth = Math.max(18, groupWidth * 0.55);

  const getX = (index) => margin.left + groupWidth * index + groupWidth / 2;
  const getY = (value) => margin.top + innerHeight - (value / yMax) * innerHeight;

  return (
    <div className="chart-wrapper">
      <div className="chart-scroll">
        <svg
          className="chart-svg"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${title}: ${groupField}, ${valueLabel}`}
        >
          <line
            x1={margin.left}
            y1={margin.top + innerHeight}
            x2={width - margin.right}
            y2={margin.top + innerHeight}
            className="chart-axis"
          />
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={margin.top + innerHeight}
            className="chart-axis"
          />

          {ticks.map((tick) => {
            const y = getY(tick);

            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  y1={y}
                  x2={width - margin.right}
                  y2={y}
                  className="chart-grid"
                />
                <text x={margin.left - 10} y={y + 4} textAnchor="end" className="chart-tick">
                  {tick}
                </text>
              </g>
            );
          })}

          <text
            x={16}
            y={margin.top + innerHeight / 2}
            className="chart-axis-label"
            transform={`rotate(-90 16 ${margin.top + innerHeight / 2})`}
          >
            {yAxisLabel}
          </text>

          {chartData.map((item, index) => {
            const x = getX(index);
            const y = getY(item.value);
            const labelTransform = `rotate(-45 ${x} ${margin.top + innerHeight + 22})`;

            return (
              <g key={item.name}>
                {chartType === 'bar' ? (
                  <rect
                    x={x - barWidth / 2}
                    y={y}
                    width={barWidth}
                    height={margin.top + innerHeight - y}
                    className="chart-bar"
                  >
                    <title>{`${item.name}: ${valueLabel} — ${item.value}`}</title>
                  </rect>
                ) : (
                  <circle cx={x} cy={y} r="6" className="chart-point">
                    <title>{`${item.name}: ${valueLabel} — ${item.value}`}</title>
                  </circle>
                )}

                <text x={x} y={y - 8} textAnchor="middle" className="chart-value">
                  {item.value}
                </text>

                <text
                  x={x}
                  y={margin.top + innerHeight + 22}
                  textAnchor="end"
                  className="chart-label"
                  transform={labelTransform}
                >
                  {item.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default Charts;
