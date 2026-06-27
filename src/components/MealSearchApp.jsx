import React, { useState } from 'react';
import { EDUCATION_OFFICES } from '../constants/educationOffices';
import { searchSchools, getWeeklyMealInfo, getWeekDates } from '../api/neis';
import './MealSearchApp.css';

const MealSearchApp = () => {
  const [selectedOffice, setSelectedOffice] = useState('B10');
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [schoolSearchResults, setSchoolSearchResults] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [searchDate, setSearchDate] = useState(getTodayString());
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [weekDates, setWeekDates] = useState([]);

  // 오늘 날짜를 YYYYMMDD 형식으로
  function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }

  // 학교 검색
  const handleSearchSchools = async () => {
    if (!schoolSearchQuery.trim()) {
      setError('학교명을 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const results = await searchSchools(selectedOffice, schoolSearchQuery);
      if (results.length === 0) {
        setError('검색 결과가 없습니다.');
        setSchoolSearchResults([]);
      } else {
        setSchoolSearchResults(results);
      }
    } catch (err) {
      setError(`학교 검색 실패: ${err.message}`);
      setSchoolSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // 학교 선택
  const handleSelectSchool = (school) => {
    setSelectedSchool(school);
    setSchoolSearchResults([]);
    setMeals([]);
    setError('');
  };

  // 급식 조회
  const handleSearchMeals = async () => {
    if (!selectedSchool) {
      setError('학교를 선택해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    setMeals([]);

    try {
      const weekDatesData = getWeekDates(searchDate);
      setWeekDates(weekDatesData);

      const mealData = await getWeeklyMealInfo(selectedOffice, selectedSchool.code, searchDate);
      
      if (mealData.length === 0) {
        setError('해당 주의 급식 정보가 없습니다.');
      } else {
        setMeals(mealData);
      }
    } catch (err) {
      setError(`급식 조회 실패: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 급식 정보를 날짜별로 그룹화
  const groupMealsByDate = () => {
    const grouped = {};
    weekDates.forEach(wd => {
      grouped[wd.date] = [];
    });

    meals.forEach(meal => {
      const mealDate = meal.MLSV_YMD;
      if (grouped[mealDate]) {
        grouped[mealDate].push(meal);
      }
    });

    return grouped;
  };

  const mealsByDate = groupMealsByDate();

  // 급식 메뉴 정렬 (알레르기 정보 제거, 줄바꿈 처리)
  const formatMenu = (menuStr) => {
    if (!menuStr) return '';
    return menuStr
      .split('\n')
      .map(line => line.replace(/\d+\./g, '').trim())
      .filter(line => line.length > 0)
      .join('\n');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🍚 학교 급식 조회</h1>
        <p>NEIS Open API 기반 학교 급식 조회 서비스</p>
      </header>

      <main className="app-main">
        {/* 검색 섹션 */}
        <section className="search-section">
          <div className="search-group">
            <label htmlFor="office-select">시도교육청</label>
            <select
              id="office-select"
              value={selectedOffice}
              onChange={(e) => {
                setSelectedOffice(e.target.value);
                setSelectedSchool(null);
                setMeals([]);
              }}
            >
              {EDUCATION_OFFICES.map(office => (
                <option key={office.code} value={office.code}>
                  {office.name}
                </option>
              ))}
            </select>
          </div>

          <div className="search-group">
            <label htmlFor="school-search">학교명</label>
            <div className="school-search-container">
              <input
                id="school-search"
                type="text"
                placeholder="학교명을 입력하세요 (예: 오금중학교)"
                value={schoolSearchQuery}
                onChange={(e) => setSchoolSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchSchools();
                  }
                }}
              />
              <button
                onClick={handleSearchSchools}
                disabled={loading}
                className="search-btn"
              >
                검색
              </button>
            </div>

            {/* 검색 결과 */}
            {schoolSearchResults.length > 0 && (
              <div className="search-results">
                <ul>
                  {schoolSearchResults.map(school => (
                    <li
                      key={school.code}
                      onClick={() => handleSelectSchool(school)}
                      className="result-item"
                    >
                      {school.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 선택된 학교 표시 */}
            {selectedSchool && (
              <div className="selected-school">
                ✓ 선택됨: <strong>{selectedSchool.name}</strong> (코드: {selectedSchool.code})
              </div>
            )}
          </div>

          <div className="search-group">
            <label htmlFor="date-input">조회 기준일</label>
            <input
              id="date-input"
              type="date"
              value={searchDate.substring(0, 4) + '-' + searchDate.substring(4, 6) + '-' + searchDate.substring(6, 8)}
              onChange={(e) => {
                const dateStr = e.target.value.replace(/-/g, '');
                setSearchDate(dateStr);
              }}
            />
          </div>

          <button
            onClick={handleSearchMeals}
            disabled={loading || !selectedSchool}
            className="inquiry-btn"
          >
            {loading ? '조회 중...' : '급식 조회'}
          </button>
        </section>

        {/* 에러 메시지 */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* 급식 정보 표시 */}
        {meals.length > 0 && (
          <section className="meal-section">
            <h2>
              {selectedSchool.name} - 주간 급식 정보
              <span className="week-range">
                {weekDates.length > 0 && `(${weekDates[0].display.split('(')[0]} ~ ${weekDates[4].display.split('(')[0]})`}
              </span>
            </h2>

            <div className="meal-cards">
              {weekDates.map(weekDate => {
                const dayMeals = mealsByDate[weekDate.date] || [];
                return (
                  <div key={weekDate.date} className="meal-card">
                    <h3>{weekDate.display}</h3>
                    {dayMeals.length > 0 ? (
                      <div className="meal-content">
                        {dayMeals.map((meal, idx) => (
                          <div key={idx} className="meal-item">
                            <div className="meal-menu">
                              <strong>중식:</strong>
                              <p>{formatMenu(meal.DDISH_NM)}</p>
                            </div>
                            {meal.NTRN_INFO && (
                              <div className="meal-nutrition">
                                <small>영양정보: {meal.NTRN_INFO}</small>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-meal">급식 정보 없음</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 초기 상태 메시지 */}
        {!error && meals.length === 0 && !loading && (
          <section className="initial-message">
            <p>위의 검색 조건을 입력하고 "급식 조회" 버튼을 클릭해주세요.</p>
          </section>
        )}
      </main>
    </div>
  );
};

export default MealSearchApp;
