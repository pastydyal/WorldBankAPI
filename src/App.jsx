import { useEffect, useState } from 'react';
import './App.css';

// Общая функция для запросов к World Bank API
async function fetchDocuments(params) {
  const query = new URLSearchParams({
    format: 'json',
    fl: 'display_title,docdt,pdfurl,url',
    ...params,
  });

  const response = await fetch(`/worldbank?${query}`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить данные');
  }

  const data = await response.json();
  const docs = data.documents || {};

  const documentsArray = Array.isArray(docs)
    ? docs
    : Object.values(docs);

  return documentsArray
    .filter((document) => document.display_title);
}

// Компонент для отображения заголовков
function DocumentList({ documents }) {
  if (!documents.length) {
    return <p>Документы не найдены.</p>;
  }

  return (
    <ul>
      {documents.map((document, index) => (
        <li key={document.id || index}>
          {document.display_title}
        </li>
      ))}
    </ul>
  );
}

// Компонент карточки документа
function DocumentCards({ documents }) {
  if (!documents.length) {
    return <p>Документы не найдены.</p>;
  }

  return (
    <div className="cards">
      {documents.map((document, index) => {
        const link = document.pdfurl || document.url;

        return (
          <div className="document-card" key={document.id || index}>
            <h3>{document.display_title}</h3>

            <p>
              Дата публикации: {document.docdt || 'Не указана'}
            </p>

            {link ? (
              <a href={link} target="_blank" rel="noreferrer">
                Открыть документ
              </a>
            ) : (
              <span>Ссылка отсутствует</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function App() {
  // Задание 1
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Задание 2
  const [cardDocuments, setCardDocuments] = useState([]);

  // Задание 3
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');

  // Задание 4
  const [topic, setTopic] = useState('energy');
  const [topicResults, setTopicResults] = useState([]);
  const [topicLoading, setTopicLoading] = useState(false);

  // Задание 5
  const [amount, setAmount] = useState(2);
  const [amountResults, setAmountResults] = useState([]);
  const [amountLoading, setAmountLoading] = useState(false);

  // Задание 6
  const [titleValue, setTitleValue] = useState('');
  const [titleResults, setTitleResults] = useState([]);
  const [titleError, setTitleError] = useState('');

  // Задание 7
  const [page, setPage] = useState(0);
  const [pageResults, setPageResults] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);

  // Первоначальная загрузка заданий 1 и 2
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [first, second] = await Promise.all([
          fetchDocuments({ qterm: 'energy', rows: 5 }),
          fetchDocuments({ qterm: 'energy', rows: 10 }),
        ]);

        setDocuments(first.slice(0, 5));
        setCardDocuments(second.slice(0, 10));
      } catch (error) {
        console.error('Ошибка первоначальной загрузки:', error);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Задание 3. Поиск по теме
  async function handleSearch(event) {
    event.preventDefault();
    setSearchError('');

    if (!searchValue.trim()) {
      setSearchError('Введите тему для поиска');
      return;
    }

    try {
      const result = await fetchDocuments({
        qterm: searchValue.trim(),
        rows: 10,
      });

      setSearchResults(result.slice(0, 10));
    } catch (error) {
      setSearchError(error.message);
    }
  }

  // Задание 4. Выбор темы
  async function handleTopicChange(event) {
    const selectedTopic = event.target.value;
    setTopic(selectedTopic);
    setTopicLoading(true);

    try {
      const result = await fetchDocuments({
        qterm: selectedTopic,
        rows: 5,
      });

      setTopicResults(result.slice(0, 5));
    } catch (error) {
      console.error('Ошибка выбора темы:', error);
      setTopicResults([]);
    } finally {
      setTopicLoading(false);
    }
  }

  // Задание 5. Выбор количества документов
  async function handleAmountChange(value) {
    setAmount(value);
    setAmountLoading(true);

    try {
      const result = await fetchDocuments({
        qterm: 'energy',
        rows: value,
      });

      setAmountResults(result.slice(0, value));
    } catch (error) {
      console.error('Ошибка загрузки количества:', error);
      setAmountResults([]);
    } finally {
      setAmountLoading(false);
    }
  }

  // Задание 6. Поиск по заголовку
  async function handleTitleSearch(event) {
    event.preventDefault();
    setTitleError('');

    if (!titleValue.trim()) {
      setTitleError('Введите слово для поиска');
      return;
    }

    try {
      const result = await fetchDocuments({
        display_title: titleValue.trim(),
        rows: 20,
      });

      const filtered = result.filter((document) =>
        document.display_title
          .toLowerCase()
          .includes(titleValue.trim().toLowerCase())
      );

      setTitleResults(filtered);
    } catch (error) {
      setTitleError(error.message);
    }
  }

  // Задание 7. Переход по страницам
  async function loadPage(nextPage) {
    setPageLoading(true);

    try {
      const result = await fetchDocuments({
        qterm: 'energy',
        rows: 5,
        os: nextPage * 5,
      });

      setPageResults(result.slice(0, 5));
      setPage(nextPage);
    } catch (error) {
      console.error('Ошибка загрузки страницы:', error);
      setPageResults([]);
    } finally {
      setPageLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>World Bank API</h1>

      {/* Задание 1 */}
      <section className="task">
        <h2>Задание 1. Список документов</h2>
        <p>Первые 5 документов по теме energy:</p>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <DocumentList documents={documents} />
        )}
      </section>

      {/* Задание 2 */}
      <section className="task">
        <h2>Задание 2. Карточки документов</h2>
        <p>Первые 10 документов по теме energy:</p>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <DocumentCards documents={cardDocuments} />
        )}
      </section>

      {/* Задание 3 */}
      <section className="task">
        <h2>Задание 3. Поиск по теме</h2>

        <form className="task-controls" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Введите тему, например energy"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />

          <button type="submit">Найти</button>
        </form>

        {searchError && <p className="error">{searchError}</p>}

        <DocumentList documents={searchResults} />
      </section>

      {/* Задание 4 */}
      <section className="task">
        <h2>Задание 4. Выбор темы</h2>

        <select value={topic} onChange={handleTopicChange}>
          <option value="energy">Energy</option>
          <option value="water">Water</option>
          <option value="education">Education</option>
        </select>

        {topicLoading ? (
          <p>Загрузка...</p>
        ) : (
          <DocumentList documents={topicResults} />
        )}
      </section>

      {/* Задание 5 */}
      <section className="task">
        <h2>Задание 5. Количество результатов</h2>
        <p>Выберите количество документов:</p>

        <div className="task-controls">
          {[2, 5, 10].map((value) => (
            <button
              key={value}
              className={amount === value ? 'active' : ''}
              onClick={() => handleAmountChange(value)}
            >
              {value}
            </button>
          ))}
        </div>

        <p>Выбрано документов: {amount}</p>

        {amountLoading ? (
          <p>Загрузка...</p>
        ) : (
          <DocumentList documents={amountResults} />
        )}
      </section>

      {/* Задание 6 */}
      <section className="task">
        <h2>Задание 6. Поиск по заголовку</h2>

        <form className="task-controls" onSubmit={handleTitleSearch}>
          <input
            type="text"
            placeholder="Введите слово из заголовка"
            value={titleValue}
            onChange={(event) => setTitleValue(event.target.value)}
          />

          <button type="submit">Найти</button>
        </form>

        {titleError && <p className="error">{titleError}</p>}

        <DocumentList documents={titleResults} />
      </section>

      {/* Задание 7 */}
      <section className="task">
        <h2>Задание 7. Следующая страница</h2>
        <p>Документы по теме energy. По 5 на странице.</p>

        {pageLoading ? (
          <p>Загрузка...</p>
        ) : (
          <DocumentList documents={pageResults} />
        )}

        <div className="task-controls">
          <button
            onClick={() => loadPage(page - 1)}
            disabled={page === 0 || pageLoading}
          >
            Назад
          </button>

          <span>Страница {page + 1}</span>

          <button
            onClick={() => loadPage(page + 1)}
            disabled={pageLoading}
          >
            Далее
          </button>
        </div>
      </section>
    </div>
  );
}

export default App;
