import axios from 'axios';

const API_KEY = '3aeace82f952472ab2151a44cf0e736b';
const BASE_URL = 'https://open.neis.go.kr/hub';

// 공통 에러 처리
const handleApiError = (error, context) => {
  if (error.response) {
    console.error(`API Error (${context}):`, error.response.status, error.response.data);
  } else if (error.request) {
    console.error(`No response (${context}):`, error.request);
  } else {
    console.error(`Error (${context}):`, error.message);
  }
  throw error;
};

/**
 * 학교 정보 검색
 * @param {string} atptOfcdcScCode - 시도교육청코드
 * @param {string} schoolName - 학교명
 * @returns {Promise<Array>} 학교 정보 배열 [{code: string, name: string}, ...]
 */
export const searchSchools = async (atptOfcdcScCode, schoolName) => {
  try {
    const response = await axios.get(`${BASE_URL}/schoolInfo`, {
      params: {
        ATPT_OFCDC_SC_CODE: atptOfcdcScCode,
        SCHUL_NM: schoolName,
        TYPE: 'json',
        KEY: API_KEY,
      },
    });

    // 응답 구조: { schoolInfo: [{ head: [...], row: [...] }, ...] }
    if (!response.data.schoolInfo || !Array.isArray(response.data.schoolInfo)) {
      return [];
    }

    // 실제 학교 목록은 schoolInfo[1].row에 있음
    if (response.data.schoolInfo.length > 1 && response.data.schoolInfo[1].row) {
      const schools = response.data.schoolInfo[1].row;
      return Array.isArray(schools)
        ? schools.map(school => ({
            code: school.SD_SCHUL_CODE,
            name: school.SCHUL_NM,
          }))
        : [];
    }

    return [];
  } catch (error) {
    handleApiError(error, 'searchSchools');
  }
};

/**
 * 주간 급식 정보 조회
 * @param {string} atptOfcdcScCode - 시도교육청코드
 * @param {string} sdSchulCode - 학교행정표준코드
 * @param {string} dateStr - 기준일 (YYYYMMDD 형식)
 * @returns {Promise<Array>} 급식 정보 배열
 */
export const getWeeklyMealInfo = async (atptOfcdcScCode, sdSchulCode, dateStr) => {
  try {
    // 기준일이 포함된 주의 월요일 구하기
    const date = new Date(
      dateStr.substring(0, 4),
      parseInt(dateStr.substring(4, 6)) - 1,
      dateStr.substring(6, 8)
    );

    const dayOfWeek = date.getDay(); // 0: 일요일, 1: 월요일, ...
    const monday = new Date(date);
    
    // 월요일까지 가기
    if (dayOfWeek === 0) {
      // 일요일이면 6일 전으로 (지난 월요일)
      monday.setDate(monday.getDate() - 6);
    } else {
      // 월~토요일이면 dayOfWeek - 1만큼 빼기
      monday.setDate(monday.getDate() - (dayOfWeek - 1));
    }

    // 월요일부터 금요일까지 조회
    const meals = [];
    for (let i = 0; i < 5; i++) {
      const mealDate = new Date(monday);
      mealDate.setDate(mealDate.getDate() + i);
      
      const mlsvYmd = formatDate(mealDate);
      
      try {
        const response = await axios.get(`${BASE_URL}/mealServiceDietInfo`, {
          params: {
            ATPT_OFCDC_SC_CODE: atptOfcdcScCode,
            SD_SCHUL_CODE: sdSchulCode,
            MLSV_YMD: mlsvYmd,
            MMEAL_SC_CODE: 2, // 중식
            TYPE: 'json',
            KEY: API_KEY,
          },
        });

        // 응답 구조: { mealServiceDietInfo: [{ head: [...], row: [...] }, ...] }
        // 또는 급식이 없을 때: { RESULT: { CODE: "INFO-200", MESSAGE: "해당하는 데이터가 없습니다." } }
        if (response.data.mealServiceDietInfo && Array.isArray(response.data.mealServiceDietInfo)) {
          if (response.data.mealServiceDietInfo.length > 1 && response.data.mealServiceDietInfo[1]?.row) {
            const rows = response.data.mealServiceDietInfo[1].row;
            const mealRows = Array.isArray(rows) ? rows : [rows];
            meals.push(...mealRows);
          }
        }
        // RESULT 필드는 급식이 없을 때이므로 무시
      } catch (error) {
        // 해당 날짜에 급식이 없을 수 있으므로 에러 무시
        console.debug(`No meal data for ${mlsvYmd}`);
      }
    }

    return meals;
  } catch (error) {
    handleApiError(error, 'getWeeklyMealInfo');
  }
};

/**
 * 날짜를 YYYYMMDD 형식으로 변환
 */
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

/**
 * 날짜 문자열로부터 주간 날짜 배열 반환
 */
export const getWeekDates = (dateStr) => {
  const date = new Date(
    dateStr.substring(0, 4),
    parseInt(dateStr.substring(4, 6)) - 1,
    dateStr.substring(6, 8)
  );

  const dayOfWeek = date.getDay();
  const monday = new Date(date);
  
  if (dayOfWeek === 0) {
    monday.setDate(monday.getDate() - 6);
  } else {
    monday.setDate(monday.getDate() - (dayOfWeek - 1));
  }

  const weekDates = [];
  const days = ['월', '화', '수', '목', '금'];
  
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    weekDates.push({
      day: days[i],
      date: formatDate(d),
      display: `${d.getMonth() + 1}/${d.getDate()}(${days[i]})`,
    });
  }

  return weekDates;
};
