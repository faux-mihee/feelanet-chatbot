
// Firebase 설정
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    getDocs,
    doc,
    getDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase 설정 (실제 프로젝트 설정으로 교체 필요)
const firebaseConfig = {
    apiKey: "AIzaSyA79NrLwfs6pRDfQIoZ9szjA1xlAVsfWGg",
  authDomain: "chat-97e92.firebaseapp.com",
  databaseURL: "https://chat-97e92-default-rtdb.firebaseio.com",
  projectId: "chat-97e92",
  storageBucket: "chat-97e92.firebasestorage.app",
  messagingSenderId: "785006700739",
  appId: "1:785006700739:web:180e9d97a698bf9c095a76"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 시간/날짜 유틸리티 함수들
function getCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

function getCurrentTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
}

function updateAllTimestamps() {
    console.log('🕒 updateAllTimestamps 함수 실행 시작');
    const currentDate = getCurrentDate();
    const currentTime = getCurrentTime();
    
    console.log('생성된 현재 날짜:', currentDate);
    console.log('생성된 현재 시간:', currentTime);
    
    // chatDate 요소 업데이트
    const chatDateElement = document.getElementById('chatDate');
    if (chatDateElement) {
        const oldText = chatDateElement.textContent;
        chatDateElement.textContent = currentDate;
        console.log('✅ chatDate 업데이트:', oldText, '->', currentDate);
    } else {
        console.log('❌ chatDate 요소를 찾을 수 없음');
    }
    
    // 모든 ai-time 요소들 업데이트
    const aiTimeElements = document.querySelectorAll('.ai-time');
    console.log('찾은 ai-time 요소 수:', aiTimeElements.length);
    aiTimeElements.forEach((element, index) => {
        const oldText = element.textContent;
        element.textContent = currentTime;
        console.log(`✅ ai-time[${index}] 업데이트:`, oldText, '->', currentTime);
    });
    
    // user-time 요소들도 업데이트
    const userTimeElements = document.querySelectorAll('.user-time');
    userTimeElements.forEach((element, index) => {
        const oldText = element.textContent;
        element.textContent = currentTime;
        console.log(`✅ user-time[${index}] 업데이트:`, oldText, '->', currentTime);
    });
    
    // 안내 섹션 시간 업데이트
    const guidanceTimeElements = document.querySelectorAll('.guidance-time');
    guidanceTimeElements.forEach((element, index) => {
        const oldText = element.textContent;
        element.textContent = currentTime;
        console.log(`✅ guidance-time[${index}] 업데이트:`, oldText, '->', currentTime);
    });
}

// DOM 요소들
const elements = {
    // 버튼들
    backButton: document.getElementById('backButton'),
    businessInquiry: document.getElementById('businessInquiry'),
    recruitment: document.getElementById('recruitment'),
    newsletter: document.getElementById('newsletter'),
    submitInquiry: document.getElementById('submitInquiry'),
    moreInfo: document.getElementById('moreInfo'),
    careerPage: document.getElementById('careerPage'),
    newsletterPage: document.getElementById('newsletterPage'),
    
    // 폼들
    businessForm: document.getElementById('businessForm'),
    businessInfo: document.getElementById('businessInfo'),
    newsletterForm: document.getElementById('newsletterForm'),
    newsletterInfo: document.getElementById('newsletterInfo'),
    recruitmentInfo: document.getElementById('recruitmentInfo'),
    
    // 입력 필드들
    userName: document.getElementById('userName'),
    userEmail: document.getElementById('userEmail'),
    userMessage: document.getElementById('userMessage'),
    subscriberName: document.getElementById('subscriberName'),
    subscriberEmail: document.getElementById('subscriberEmail'),
    privacyAgree: document.getElementById('privacyAgree'),
    
    // 뉴스레터 폼 요소들
    newsletterEmail: document.getElementById('newsletterEmail'),
    newsletterPrivacyConsent: document.getElementById('newsletterPrivacyConsent'),
    newsletterMarketingConsent: document.getElementById('newsletterMarketingConsent'),
    submitNewsletter: document.getElementById('submitNewsletter'),
    
    // 사용자 메시지 관련
    userMessageSection: document.getElementById('userMessageSection'),
    userSelectedText: document.getElementById('userSelectedText'),
    
    // 메시지 내용들
    newsletterMessageContent: document.getElementById('newsletterMessageContent'),
    
    // 날짜 요소
    chatDate: document.getElementById('chatDate'),
    
    // 기타
    chatScrollArea: document.getElementById('chatScrollArea'),
    scrollbarThumb: document.getElementById('scrollbarThumb'),
    
    // 모달 관련
    privacyLink: document.getElementById('privacyLink'),
    marketingLink: document.getElementById('marketingLink'),
    privacyModal: document.getElementById('privacyModal'),
    marketingModal: document.getElementById('marketingModal')
};

// 상태 관리
let currentView = 'main';
let chatData = [];

// 유틸리티 함수들
const utils = {
    // 이메일 유효성 검사
    validateEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    // 입력값 검증
    validateInput: (value, minLength = 1) => {
        return value && value.trim().length >= minLength;
    },
    
    // 성공 메시지 표시
    showSuccessMessage: (container, message) => {
        const existingMessage = container.querySelector('.success-message, .error-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'success-message';
        messageDiv.textContent = message;
        container.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    },
    
    // 에러 메시지 표시
    showErrorMessage: (container, message) => {
        const existingMessage = container.querySelector('.success-message, .error-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'error-message';
        messageDiv.textContent = message;
        container.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    },
    
    // 로딩 상태 토글
    toggleLoading: (element, isLoading) => {
        if (isLoading) {
            element.classList.add('loading');
            element.disabled = true;
        } else {
            element.classList.remove('loading');
            element.disabled = false;
        }
    },
    
    // 폼 초기화
    resetForm: (formElement) => {
        const inputs = formElement.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
    },
    
    // 현재 시간 포맷팅
    getCurrentTime: () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes.toString().padStart(2, '0');
        return `${displayHours}:${displayMinutes} ${ampm}`;
    },

    // 현재 날짜 포맷팅 (YYYY.MM.DD 형식)
    getCurrentDate: () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        return `${year}.${month}.${day}`;
    },
    
    // 사용자 메시지 표시
    showUserMessage: (message) => {
        elements.userSelectedText.textContent = message;
        elements.userMessageSection.querySelector('.user-time').textContent = utils.getCurrentTime();
        elements.userMessageSection.classList.remove('hidden');
        
        // 스크롤바만 업데이트 (위치 변경 없음)
        setTimeout(() => {
            scrollManager.updateScrollbar();
        }, 100);
    },
    
    // 사용자 메시지 숨기기
    hideUserMessage: () => {
        elements.userMessageSection.classList.add('hidden');
    },

    // 모든 AI 시간을 현재 시간으로 업데이트
    updateAllAiTimes: () => {
        const currentTime = utils.getCurrentTime();
        const aiTimeElements = document.querySelectorAll('.ai-time');
        
        aiTimeElements.forEach(timeElement => {
            timeElement.textContent = currentTime;
        });
        
        console.log('AI 메시지 시간 업데이트:', currentTime);
    },

    // 채팅 날짜를 현재 날짜로 업데이트
    updateChatDate: () => {
        if (elements.chatDate) {
            const currentDate = utils.getCurrentDate();
            elements.chatDate.textContent = currentDate;
            console.log('채팅 날짜 업데이트:', currentDate);
        }
    },

    // 디바운싱된 이메일 저장 함수
    debounceEmailSave: (() => {
        let timeoutId = null;
        return (email) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(async () => {
                if (email && email.includes('@')) {
                    console.log('이메일 자동 저장 시도:', email);
                    try {
                        const result = await firebaseOperations.saveNewsletterEmailTemp(email);
                        if (result.success) {
                            console.log('이메일 자동 저장 성공:', email);
                        }
                    } catch (error) {
                        console.error('이메일 자동 저장 실패:', error);
                    }
                }
            }, 1000); // 1초 후 실행
        };
    })()
};

// Firebase 데이터베이스 함수들
const firebaseOperations = {
    // 사업문의 정보 가져오기
    getBusinessInfo: async () => {
        try {
            const businessDocRef = doc(db, 'business', 'business-01');
            const docSnapshot = await getDoc(businessDocRef);
            
            if (docSnapshot.exists()) {
                const data = docSnapshot.data();
                return { 
                    success: true, 
                    info: data.info || '사업문의에 대한 정보를 불러오는 중입니다...' 
                };
            } else {
                return { 
                    success: true, 
                    info: '사업문의에 대해 궁금한 사항을 문의해 주세요.<br>빠른 시일 내에 답변드리겠습니다.' 
                };
            }
        } catch (error) {
            console.error('사업문의 정보 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                info: '사업문의에 대해 궁금한 사항을 문의해 주세요.<br>빠른 시일 내에 답변드리겠습니다.'
            };
        }
    },

    // business-depth 컬렉션 문서들 가져오기
    getBusinessSubList: async () => {
        try {
            console.log('=== Firebase business-depth 컬렉션 조회 시작 ===');
            console.log('Firebase 경로 조회: /business-depth');
            console.log('Firebase db 객체:', db);
            
            // business-depth 컬렉션 참조 (order 필드로 정렬하지 않고 우선 단순 조회)
            const businessDepthCollection = collection(db, 'business-depth');
            
            console.log('컬렉션 참조:', businessDepthCollection);
            console.log('쿼리 실행 중...');
            
            // 먼저 단순 조회로 테스트
            const querySnapshot = await getDocs(businessDepthCollection);
            const items = [];
            
            console.log('✅ 쿼리 완료!');
            console.log('조회된 문서 수:', querySnapshot.size);
            
            if (querySnapshot.size === 0) {
                console.log('❌ business-depth 컬렉션에 문서가 없습니다!');
                return { success: true, items: [], titles: [] };
            }
            
            console.log('business-depth 컬렉션 문서명 나열:');
            
            // title 필드들을 별도로 수집
            const titleList = [];
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('문서명(ID):', doc.id);
                console.log('title 필드:', data.title || '제목 없음');
                console.log('문서 데이터:', data);
                
                // title 필드 수집
                if (data.title) {
                    titleList.push(data.title);
                }
                
                // title 필드가 있거나 info 필드가 있는 문서 추가
                if (data.title || data.info) {
                    items.push({
                        id: doc.id,
                        title: data.title || doc.id, // title이 없으면 문서 ID 사용
                        info: data.info || '', // info가 없으면 빈 문자열
                        description: data.description || data.info || '', // description이 없으면 info 사용, 둘 다 없으면 빈 문자열
                        order: data.order || 0,
                        ...data
                    });
                }
            });
            
            // title 필드들 나열
            console.log('=== business-depth 컬렉션 title 필드 나열 ===');
            if (titleList.length > 0) {
                console.log('수집된 title들:', titleList);
                titleList.forEach((title, index) => {
                    console.log(`${index + 1}. ${title}`);
                });
            } else {
                console.log('title 필드를 가진 문서가 없습니다.');
            }
            
            console.log('business-depth 컬렉션 문서들:', items);
            console.log('최종 아이템 배열:', items);
            return { success: true, items, titles: titleList };
        } catch (error) {
            console.error('❌ business-depth 컬렉션 조회 오류:', error);
            console.error('에러 메시지:', error.message);
            console.error('에러 스택:', error.stack);
            console.error('Firebase 연결 상태 확인 필요');
            return { 
                success: false, 
                error: error.message,
                items: [],
                titles: []
            };
        }
    },

    // ai-collection 컬렉션 문서들 가져오기
    getAiCollectionList: async () => {
        try {
            console.log('=== Firebase ai-collection 서브컬렉션 조회 시작 ===');
            console.log('Firebase 경로 조회: /business-depth/AI/ai-collection');
            
            // business-depth/AI 문서의 ai-collection 서브컬렉션 참조
            const aiDocRef = doc(db, 'business-depth', 'AI');
            const aiCollectionRef = collection(aiDocRef, 'ai-collection');
            
            console.log('AI 문서 참조:', aiDocRef);
            console.log('서브컬렉션 참조:', aiCollectionRef);
            console.log('쿼리 실행 중...');
            
            const querySnapshot = await getDocs(aiCollectionRef);
            const items = [];
            
            console.log('✅ 쿼리 완료!');
            console.log('조회된 문서 수:', querySnapshot.size);
            
            if (querySnapshot.size === 0) {
                console.log('❌ /business-depth/AI/ai-collection 서브컬렉션에 문서가 없습니다!');
                return { success: true, items: [], titles: [] };
            }
            
            console.log('/business-depth/AI/ai-collection 서브컬렉션 문서명 나열:');
            
            // title 필드들을 별도로 수집
            const titleList = [];
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('문서명(ID):', doc.id);
                console.log('title 필드:', data.title || '제목 없음');
                console.log('문서 데이터:', data);
                
                // title 필드 수집
                if (data.title) {
                    titleList.push(data.title);
                }
                
                // title 필드가 있거나 info 필드가 있는 문서 추가
                if (data.title || data.info) {
                    items.push({
                        id: doc.id,
                        title: data.title || doc.id,
                        info: data.info || '',
                        description: data.description || data.info || '',
                        order: data.order || 0,
                        ...data
                    });
                }
            });
            
            // title 필드들 나열
            console.log('=== /business-depth/AI/ai-collection 서브컬렉션 title 필드 나열 ===');
            if (titleList.length > 0) {
                console.log('수집된 title들:', titleList);
                titleList.forEach((title, index) => {
                    console.log(`${index + 1}. ${title}`);
                });
            } else {
                console.log('title 필드를 가진 문서가 없습니다.');
            }
            
            console.log('/business-depth/AI/ai-collection 서브컬렉션 문서들:', items);
            console.log('최종 아이템 배열:', items);
            return { success: true, items, titles: titleList };
        } catch (error) {
            console.error('❌ /business-depth/AI/ai-collection 서브컬렉션 조회 오류:', error);
            console.error('에러 메시지:', error.message);
            console.error('에러 스택:', error.stack);
            console.error('경로 확인: /business-depth/AI/ai-collection');
            return { 
                success: false, 
                error: error.message,
                items: [],
                titles: []
            };
        }
    },

    // 네트워크보안 컬렉션 문서들 가져오기
    getNetworkCollectionList: async () => {
        try {
            console.log('=== Firebase network-collection 서브컬렉션 조회 시작 ===');
            console.log('Firebase 경로 조회: /business-depth/네트워크 보안/network-collection');
            
            const networkDocRef = doc(db, 'business-depth', '네트워크 보안');
            const networkCollectionRef = collection(networkDocRef, 'network-collection');
            
            const querySnapshot = await getDocs(networkCollectionRef);
            const items = [];
            const titleList = [];
            
            console.log('조회된 문서 수:', querySnapshot.size);
            
            if (querySnapshot.size === 0) {
                console.log('❌ network-collection 서브컬렉션에 문서가 없습니다!');
                return { success: true, items: [], titles: [] };
            }
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('문서명(ID):', doc.id);
                console.log('title 필드:', data.title || '제목 없음');
                
                if (data.title) {
                    titleList.push(data.title);
                }
                
                if (data.title || data.info) {
                    items.push({
                        id: doc.id,
                        title: data.title || doc.id,
                        info: data.info || '',
                        description: data.description || data.info || '',
                        order: data.order || 0,
                        ...data
                    });
                }
            });
            
            console.log('network-collection 서브컬렉션 문서들:', items);
            return { success: true, items, titles: titleList };
        } catch (error) {
            console.error('❌ network-collection 서브컬렉션 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                items: [],
                titles: []
            };
        }
    },

    // 디지털 인프라 컬렉션 문서들 가져오기
    getDxCollectionList: async () => {
        try {
            console.log('=== Firebase dx-collection 서브컬렉션 조회 시작 ===');
            console.log('Firebase 경로 조회: /business-depth/디지털 인프라/dx-collection');
            
            const dxDocRef = doc(db, 'business-depth', '디지털 인프라');
            const dxCollectionRef = collection(dxDocRef, 'dx-collection');
            
            const querySnapshot = await getDocs(dxCollectionRef);
            const items = [];
            const titleList = [];
            
            console.log('조회된 문서 수:', querySnapshot.size);
            
            if (querySnapshot.size === 0) {
                console.log('❌ dx-collection 서브컬렉션에 문서가 없습니다!');
                return { success: true, items: [], titles: [] };
            }
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('문서명(ID):', doc.id);
                console.log('title 필드:', data.title || '제목 없음');
                
                if (data.title) {
                    titleList.push(data.title);
                }
                
                if (data.title || data.info) {
                    items.push({
                        id: doc.id,
                        title: data.title || doc.id,
                        info: data.info || '',
                        description: data.description || data.info || '',
                        order: data.order || 0,
                        ...data
                    });
                }
            });
            
            console.log('dx-collection 서브컬렉션 문서들:', items);
            return { success: true, items, titles: titleList };
        } catch (error) {
            console.error('❌ dx-collection 서브컬렉션 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                items: [],
                titles: []
            };
        }
    },

    // 보안관제 컬렉션 문서들 가져오기
    getSecurityCollectionList: async () => {
        try {
            console.log('=== Firebase security-collection 서브컬렉션 조회 시작 ===');
            console.log('Firebase 경로 조회: /business-depth/보안관제/security-collection');
            
            const securityDocRef = doc(db, 'business-depth', '보안관제');
            const securityCollectionRef = collection(securityDocRef, 'security-collection');
            
            const querySnapshot = await getDocs(securityCollectionRef);
            const items = [];
            const titleList = [];
            
            console.log('조회된 문서 수:', querySnapshot.size);
            
            if (querySnapshot.size === 0) {
                console.log('❌ security-collection 서브컬렉션에 문서가 없습니다!');
                return { success: true, items: [], titles: [] };
            }
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('문서명(ID):', doc.id);
                console.log('title 필드:', data.title || '제목 없음');
                
                if (data.title) {
                    titleList.push(data.title);
                }
                
                if (data.title || data.info) {
                    items.push({
                        id: doc.id,
                        title: data.title || doc.id,
                        info: data.info || '',
                        description: data.description || data.info || '',
                        order: data.order || 0,
                        ...data
                    });
                }
            });
            
            console.log('security-collection 서브컬렉션 문서들:', items);
            return { success: true, items, titles: titleList };
        } catch (error) {
            console.error('❌ security-collection 서브컬렉션 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                items: [],
                titles: []
            };
        }
    },

    // 채용 정보 가져오기
    getCareerInfo: async () => {
        try {
            const careerQuery = query(
                collection(db, 'career'), 
                orderBy('timestamp', 'desc')
            );
            
            return new Promise((resolve, reject) => {
                const unsubscribe = onSnapshot(careerQuery, (snapshot) => {
                    if (!snapshot.empty) {
                        const latestDoc = snapshot.docs[0];
                        const data = latestDoc.data();
                        resolve({ success: true, info: data.info || '채용 정보를 불러오는 중입니다...' });
                    } else {
                        resolve({ 
                            success: true, 
                            info: '필라넷과 함께 성장할 소중한 인재를 찾습니다.<br>채용 중인 공고와 인재상을 확인하세요.' 
                        });
                    }
                    unsubscribe();
                }, (error) => {
                    console.error('채용 정보 조회 오류:', error);
                    reject({ success: false, error: error.message });
                });
            });
        } catch (error) {
            console.error('채용 정보 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                info: '필라넷과 함께 성장할 소중한 인재를 찾습니다.<br>채용 중인 공고와 인재상을 확인하세요.'
            };
        }
    },

    // 사업문의 저장
    saveBussinessInquiry: async (data) => {
        try {
            const docRef = await addDoc(collection(db, 'business_inquiries'), {
                name: data.name,
                email: data.email,
                message: data.message,
                timestamp: serverTimestamp(),
                status: 'pending'
            });
            console.log('사업문의 저장 완료:', docRef.id);
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error('사업문의 저장 오류:', error);
            return { success: false, error: error.message };
        }
    },
    
    // 뉴스레터 정보 가져오기
    getNewsletterInfo: async () => {
        try {
            console.log('뉴스레터 정보 조회 시작...');
            const newsletterDocRef = doc(db, 'newsletter', 'newsletter-sub');
            const docSnapshot = await getDoc(newsletterDocRef);
            
            if (docSnapshot.exists()) {
                const data = docSnapshot.data();
                console.log('뉴스레터 정보 조회 성공:', data);
                return { 
                    success: true, 
                    info: data.info || '매달 DX·보안 분야의 주요 소식과 IT 트렌드를 전해드립니다.' 
                };
            } else {
                console.log('뉴스레터 문서가 존재하지 않음');
                return { 
                    success: true, 
                    info: '매달 DX·보안 분야의 주요 소식과 IT 트렌드를 전해드립니다.' 
                };
            }
        } catch (error) {
            console.error('뉴스레터 정보 조회 오류:', error);
            return { 
                success: false, 
                error: error.message,
                info: '매달 DX·보안 분야의 주요 소식과 IT 트렌드를 전해드립니다.' 
            };
        }
    },

    // 뉴스레터 구독 저장
    saveNewsletterSubscription: async (data) => {
        try {
            const subscriptionData = {
                email: data.email,
                timestamp: serverTimestamp(),
                status: 'active'
            };

            // 기존 폼 데이터 (이름과 privacyAgreed)
            if (data.name) {
                subscriptionData.name = data.name;
                subscriptionData.privacyAgreed = data.privacyAgreed;
            }

            // 새로운 폼 데이터 (개별 동의 항목들)
            if (data.privacyConsent !== undefined) {
                subscriptionData.privacyConsent = data.privacyConsent;
                subscriptionData.marketingConsent = data.marketingConsent || false;
            }

            const docRef = await addDoc(collection(db, 'newsletter_subscriptions'), subscriptionData);
            console.log('뉴스레터 구독 저장 완료:', docRef.id);
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error('뉴스레터 구독 저장 오류:', error);
            return { success: false, error: error.message };
        }
    },

    // 뉴스레터 이메일 임시 저장 (입력 중)
    saveNewsletterEmailTemp: async (email) => {
        try {
            // 이메일 유효성 검사
            if (!email || !email.includes('@')) {
                return { success: false, error: 'Invalid email' };
            }

            const tempData = {
                email: email,
                status: 'draft',
                timestamp: serverTimestamp(),
                sessionId: sessionStorage.getItem('chatSessionId') || 'anonymous'
            };

            const docRef = await addDoc(collection(db, 'newsletter_email_drafts'), tempData);
            console.log('뉴스레터 이메일 임시 저장 완료:', docRef.id);
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error('뉴스레터 이메일 임시 저장 오류:', error);
            return { success: false, error: error.message };
        }
    },
    
    // 채팅 로그 저장
    saveChatLog: async (data) => {
        try {
            const docRef = await addDoc(collection(db, 'chat_logs'), {
                action: data.action,
                details: data.details,
                timestamp: serverTimestamp(),
                userAgent: navigator.userAgent,
                sessionId: sessionStorage.getItem('chatSessionId') || 'anonymous'
            });
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error('채팅 로그 저장 오류:', error);
            return { success: false, error: error.message };
        }
    },

    // 상담 신청 폼 저장 (contact-forms 컬렉션)
    saveContactForm: async (formData) => {
        try {
            console.log('상담 신청 폼 저장 시작:', formData);
            
            const contactData = {
                name: formData.name,
                company: formData.company,
                department: formData.department || '',
                position: formData.position || '',
                email: formData.email,
                selectedService: formData.selectedService,
                privacyAgreed: formData.privacyAgreed,
                submissionDate: serverTimestamp(),
                userAgent: navigator.userAgent,
                sessionId: sessionStorage.getItem('chatSessionId') || 'anonymous',
                status: 'pending' // 처리 상태
            };

            const docRef = await addDoc(collection(db, 'contact-forms'), contactData);
            console.log('✅ 상담 신청 폼 저장 완료, ID:', docRef.id);
            
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error('❌ 상담 신청 폼 저장 오류:', error);
            return { success: false, error: error.message };
        }
    }
};

// 뷰 관리 함수들
const viewManager = {
    // 모든 폼 숨기기
    hideAllForms: () => {
        elements.businessForm.classList.add('hidden');
        elements.businessInfo.classList.add('hidden');
        elements.newsletterForm.classList.add('hidden');
        elements.newsletterInfo?.classList.add('hidden');
        elements.recruitmentInfo.classList.add('hidden');
        
        // 버튼 상태 초기화
        document.querySelectorAll('.option-button').forEach(btn => {
            btn.classList.remove('active');
        });
    },
    
    // 메인 뷰로 돌아가기
    showMainView: () => {
        viewManager.hideAllForms();
        utils.hideUserMessage();
        currentView = 'main';
        
        // 채팅 로그 저장
        firebaseOperations.saveChatLog({
            action: 'back_to_main',
            details: 'User returned to main view'
        });
    },
    
    // 사업문의 뷰 표시
    showBusinessInquiry: async () => {
        viewManager.hideAllForms();
        elements.businessInfo.classList.remove('hidden');
        elements.businessInquiry.classList.add('active');
        currentView = 'business-info';
        
        // 사용자 메시지 표시
        utils.showUserMessage('사업문의');
        
        // AI 시간 업데이트
        setTimeout(() => {
            const businessInfoTime = elements.businessInfo.querySelector('.ai-time');
            if (businessInfoTime) {
                businessInfoTime.textContent = utils.getCurrentTime();
            }
        }, 100);
        
        // Firebase에서 사업문의 정보 가져오기
        try {
            const businessData = await firebaseOperations.getBusinessInfo();
            if (businessData.success && businessData.info) {
                // 사업문의 정보 메시지 업데이트
                const messageContent = document.getElementById('businessMessageContent');
                if (messageContent) {
                    messageContent.innerHTML = businessData.info;
                }
            }
        } catch (error) {
            console.error('사업문의 정보 로드 실패:', error);
            // 기본 메시지 유지
        }

        // business-depth 컬렉션의 문서들 로드 및 표시
        try {
            console.log('=== business-depth 데이터 로딩 시작 ===');
            const businessSubData = await firebaseOperations.getBusinessSubList();
            console.log('business-depth 데이터 조회 결과:', businessSubData);
            console.log('businessSubData.success:', businessSubData.success);
            console.log('businessSubData.items:', businessSubData.items);
            console.log('businessSubData.items 길이:', businessSubData.items?.length || 0);
            
            if (businessSubData.success && businessSubData.items && businessSubData.items.length > 0) {
                console.log('✅ business-depth 데이터 있음, 아이템 표시...');
                viewManager.displayBusinessSubItems(businessSubData.items);
            } else {
                console.log('❌ business-depth 데이터가 없거나 조회 실패');
                console.log('success:', businessSubData.success);
                console.log('items:', businessSubData.items);
                viewManager.displayBusinessSubItems([]);
            }
        } catch (error) {
            console.error('❌ business-depth 데이터 로드 실패:', error);
            viewManager.displayBusinessSubItems([]);
        }
        
        // 채팅 로그 저장
        firebaseOperations.saveChatLog({
            action: 'select_business_inquiry',
            details: 'User selected business inquiry option'
        });
    },

    // business inquiry 관련 기록과 요소들 제거
    clearBusinessInquiryHistory: () => {
        console.log('Business inquiry 히스토리 제거 중...');
        
        // business inquiry 관련 섹션들 숨기기
        elements.businessInfo?.classList.add('hidden');
        elements.businessForm?.classList.add('hidden');
        
        // chat-content에서 동적으로 생성된 사용자 메시지와 AI 응답 제거
        const chatContent = document.querySelector('.chat-content');
        if (chatContent) {
            // 최상단 기본 ai-message-section은 제외하고 동적으로 생성된 섹션들만 제거
            const allSections = chatContent.children;
            const sectionsToRemove = [];
            
            // 첫 번째 ai-message-section 이후의 모든 동적 섹션들을 찾음
            let foundFirstAiSection = false;
            for (let i = 0; i < allSections.length; i++) {
                const section = allSections[i];
                
                // 첫 번째 ai-message-section을 찾으면 플래그 설정
                if (section.classList.contains('ai-message-section') && !foundFirstAiSection) {
                    foundFirstAiSection = true;
                    continue;
                }
                
                // 첫 번째 ai-message-section 이후의 user-message-section과 ai-message-section 제거 대상에 추가
                if (foundFirstAiSection && 
                    (section.classList.contains('user-message-section') || 
                     section.classList.contains('ai-message-section'))) {
                    sectionsToRemove.push(section);
                }
            }
            
            // 수집된 섹션들 제거
            sectionsToRemove.forEach(section => {
                console.log('동적 섹션 제거:', section.className);
                section.remove();
            });
            
            console.log(`총 ${sectionsToRemove.length}개의 동적 섹션 제거됨`);
        }
        
        // business inquiry 버튼 비활성화
        elements.businessInquiry?.classList.remove('active');
        
        console.log('Business inquiry 히스토리 제거 완료');
    },
    
    // 인재채용 뷰 표시
    showRecruitment: async () => {
        // business inquiry 히스토리 제거
        viewManager.clearBusinessInquiryHistory();
        
        viewManager.hideAllForms();
        elements.recruitmentInfo.classList.remove('hidden');
        elements.recruitment.classList.add('active');
        currentView = 'recruitment';
        
        // 사용자 메시지 표시
        utils.showUserMessage('인재채용');
        
        // AI 시간 업데이트
        setTimeout(() => {
            const recruitmentInfoTime = elements.recruitmentInfo.querySelector('.ai-time');
            if (recruitmentInfoTime) {
                recruitmentInfoTime.textContent = utils.getCurrentTime();
            }
        }, 100);
        
        // Firebase에서 채용 정보 가져오기
        try {
            const careerData = await firebaseOperations.getCareerInfo();
            if (careerData.success && careerData.info) {
                // 채용 정보 메시지 업데이트
                const messageContent = document.getElementById('careerMessageContent');
                if (messageContent) {
                    messageContent.innerHTML = careerData.info;
                }
            }
        } catch (error) {
            console.error('채용 정보 로드 실패:', error);
            // 기본 메시지 유지
        }
        
        // 채팅 로그 저장
        firebaseOperations.saveChatLog({
            action: 'select_recruitment',
            details: 'User selected recruitment option'
        });
    },
    
    // 뉴스레터 뷰 표시
    showNewsletter: async () => {
        // business inquiry 히스토리 제거
        viewManager.clearBusinessInquiryHistory();
        
        viewManager.hideAllForms();
        // AI 프로필과 메시지를 포함한 뉴스레터 정보 표시
        elements.newsletterInfo?.classList.remove('hidden');
        elements.newsletterForm.classList.remove('hidden');
        elements.newsletter.classList.add('active');
        currentView = 'newsletter';
        
        // 사용자 메시지 표시
        utils.showUserMessage('뉴스레터 구독 신청');
        
        // AI 시간 업데이트
        setTimeout(() => {
            const newsletterFormTime = elements.newsletterForm.querySelector('.ai-time');
            if (newsletterFormTime) {
                newsletterFormTime.textContent = utils.getCurrentTime();
            }
        }, 100);
        
        try {
            console.log('뉴스레터 정보 로딩 중...');
            // Firebase에서 뉴스레터 정보 가져오기
            const newsletterData = await firebaseOperations.getNewsletterInfo();
            
            if (newsletterData.success && elements.newsletterMessageContent) {
                console.log('뉴스레터 메시지 업데이트:', newsletterData.info);
                elements.newsletterMessageContent.innerHTML = newsletterData.info;
            } else {
                console.error('뉴스레터 정보 로딩 실패:', newsletterData.error);
            }
        } catch (error) {
            console.error('뉴스레터 정보 로딩 중 오류:', error);
            if (elements.newsletterMessageContent) {
                elements.newsletterMessageContent.innerHTML = '매달 DX·보안 분야의 주요 소식과 IT 트렌드를 전해드립니다.';
            }
        }
        
        // 채팅 로그 저장
        firebaseOperations.saveChatLog({
            action: 'select_newsletter',
            details: 'User selected newsletter subscription option'
        });
    },

    // business-sub 아이템들 표시
    displayBusinessSubItems: (items) => {
        console.log('=== displayBusinessSubItems 함수 시작 ===');
        console.log('받은 items 배열:', items);
        console.log('items 배열 길이:', items?.length || 0);
        
        const container = document.getElementById('businessSubItems');
        console.log('businessSubItems 컨테이너 요소:', container);
        
        if (!container) {
            console.error('businessSubItems 컨테이너를 찾을 수 없습니다.');
            console.log('DOM에서 business-sub-items 클래스로 다시 검색 시도...');
            const altContainer = document.querySelector('.business-sub-items');
            console.log('대체 컨테이너:', altContainer);
            return;
        }

        console.log('business-sub 아이템 표시:', items);
        console.log('컨테이너 현재 내용:', container.innerHTML);

        // 기존 아이템들 제거
        container.innerHTML = '';

        if (!items || items.length === 0) {
            container.innerHTML = '<p class="no-items-message">현재 제공 중인 사업 항목이 없습니다.</p>';
            console.log('❌ 사업 항목이 없어 기본 메시지 표시');
            console.log('items가 undefined이거나 빈 배열입니다:', items);
            return;
        }

        console.log('✅ 아이템이 있음, 표시 시작...');

        // option-buttons 컨테이너 생성
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'option-buttons';
        
        // 각 아이템을 option-button 스타일로 생성 (문서 라벨만 표시)
        items.forEach((item, index) => {
            console.log(`business-depth 아이템 ${index + 1} 생성:`, item);
            console.log(`문서 ID: "${item.id}"`);
            
            const itemElement = document.createElement('button');
            itemElement.className = 'option-button';
            itemElement.dataset.itemId = item.id;
            
            // 문서 라벨(ID)만 표시
            itemElement.textContent = item.id;

            // 클릭 이벤트 추가
            itemElement.addEventListener('click', () => {
                viewManager.handleBusinessSubItemClick(item);
            });

            buttonContainer.appendChild(itemElement);
        });
        
        container.appendChild(buttonContainer);

        // 스크롤바만 업데이트 (위치 변경 없음)
        setTimeout(() => {
            scrollManager.updateScrollbar();
        }, 100);
    },

    // business-sub 아이템 클릭 처리
    handleBusinessSubItemClick: (item) => {
        console.log('Business sub item 클릭:', item);
        
        // 선택된 아이템 하이라이트 (active 클래스 사용)
        document.querySelectorAll('#businessSubItems .option-button').forEach(el => {
            el.classList.remove('active');
        });
        document.querySelector(`[data-item-id="${item.id}"]`)?.classList.add('active');

        // 사업문의 관련 이전 선택 내용들 제거 (사업문의 이후에 추가된 모든 섹션들 삭제)
        viewManager.clearBusinessInquirySubContent();

        // 사용자 메시지를 채팅 히스토리에 추가
        viewManager.addUserMessageToChat(item.id);
        
        // AI 응답을 채팅 히스토리에 추가
        viewManager.addAiResponseToChat(item);

        // 로그 저장
        firebaseOperations.saveChatLog({
            action: 'select_business_sub_item',
            details: `User selected business sub item: ${item.id}`
        });
    },

    // 사업문의 하위 내용들 제거 (business-info 이후에 추가된 섹션들 삭제)
    clearBusinessInquirySubContent: () => {
        const chatContent = document.querySelector('.chat-content');
        if (!chatContent) {
            console.error('chat-content를 찾을 수 없습니다.');
            return;
        }

        // business-info 요소를 찾기
        const businessInfo = document.getElementById('businessInfo');
        if (!businessInfo) {
            console.error('businessInfo 요소를 찾을 수 없습니다.');
            return;
        }

        // business-info 이후에 있는 모든 user-message-section과 ai-message-section 제거
        let nextElement = businessInfo.nextElementSibling;
        const elementsToRemove = [];
        
        while (nextElement) {
            if (nextElement.classList.contains('user-message-section') || 
                nextElement.classList.contains('ai-message-section')) {
                elementsToRemove.push(nextElement);
            }
            nextElement = nextElement.nextElementSibling;
        }

        // 수집된 요소들 제거
        elementsToRemove.forEach(element => {
            console.log('사업문의 하위 내용 제거:', element.className);
            element.remove();
        });
    },

    // 서브컬렉션 관련 하위 내용들 제거 (서브컬렉션 버튼들 이후에 추가된 섹션들 삭제)
    clearSubCollectionContent: () => {
        const chatContent = document.querySelector('.chat-content');
        if (!chatContent) {
            console.error('chat-content를 찾을 수 없습니다.');
            return;
        }

        // 가장 최근에 추가된 서브컬렉션 버튼 컨테이너들을 찾기
        const collectionButtonContainers = chatContent.querySelectorAll('.option-buttons[class*="-collection-buttons"]');
        
        if (collectionButtonContainers.length === 0) {
            console.log('서브컬렉션 버튼 컨테이너를 찾을 수 없습니다.');
            return;
        }

        // 가장 마지막 서브컬렉션 버튼 컨테이너 찾기
        const lastButtonContainer = collectionButtonContainers[collectionButtonContainers.length - 1];
        
        // 해당 컨테이너의 부모 AI 메시지 섹션 찾기
        const parentAiSection = lastButtonContainer.closest('.ai-message-section');
        if (!parentAiSection) {
            console.error('부모 AI 메시지 섹션을 찾을 수 없습니다.');
            return;
        }

        // 해당 AI 메시지 섹션 이후에 있는 모든 user-message-section과 ai-message-section 제거
        let nextElement = parentAiSection.nextElementSibling;
        const elementsToRemove = [];
        
        while (nextElement) {
            if (nextElement.classList.contains('user-message-section') || 
                nextElement.classList.contains('ai-message-section')) {
                elementsToRemove.push(nextElement);
            }
            nextElement = nextElement.nextElementSibling;
        }

        // 수집된 요소들 제거
        elementsToRemove.forEach(element => {
            console.log('서브컬렉션 하위 내용 제거:', element.className);
            element.remove();
        });
    },

    // 채팅 히스토리에 사용자 메시지 추가
    addUserMessageToChat: (message) => {
        const chatContent = document.querySelector('.chat-content');
        if (!chatContent) {
            console.error('chat-content를 찾을 수 없습니다.');
            return;
        }
        
        // 새로운 사용자 메시지 섹션 생성
        const userMessageSection = document.createElement('div');
        userMessageSection.className = 'user-message-section';
        
        userMessageSection.innerHTML = `
            <div class="user-message">
                <div class="user-time">${utils.getCurrentTime()}</div>
                <div class="user-bubble">
                    <span>${message}</span>
                </div>
            </div>
        `;
        
        // 채팅 내용 끝에 추가
        chatContent.appendChild(userMessageSection);
        
        // 스크롤바만 업데이트 (위치 변경 없음)
        setTimeout(() => {
            scrollManager.updateScrollbar();
        }, 100);
    },

    // 채팅 히스토리에 AI 응답 추가
    addAiResponseToChat: async (item, isSubCollectionItem = false) => {
        console.log('=== addAiResponseToChat 호출됨 ===');
        console.log('item:', item);
        console.log('isSubCollectionItem:', isSubCollectionItem);
        
        const chatContent = document.querySelector('.chat-content');
        if (!chatContent) {
            console.error('chat-content를 찾을 수 없습니다.');
            return;
        }
        
        // AI 메시지 내용 준비 (info 필드 사용, 없으면 기본 메시지)
        const infoContent = item.info || `${item.id}에 대한 상세 정보를 준비 중입니다.`;
        
        // 새로운 AI 메시지 섹션 생성
        const aiMessageSection = document.createElement('div');
        aiMessageSection.className = 'ai-message-section';
        
        aiMessageSection.innerHTML = `
            <!-- AI 프로필 -->
            <div class="ai-profile">
                <div class="ai-avatar">
                    <img src="https://www.figma.com/api/mcp/asset/9828bc41-0cb3-4536-8d48-e5a902d8b67c" alt="필라넷 AI" class="ai-avatar-img">
                </div>
                <div class="ai-info">
                    <div class="ai-name">필라넷</div>
                    <div class="ai-time">${utils.getCurrentTime()}</div>
                </div>
            </div>

            <!-- AI 메시지 -->
            <div class="ai-message">
                <div class="message-content">
                    ${infoContent}
                </div>
            </div>
        `;
        
        // 채팅 내용 끝에 추가
        chatContent.appendChild(aiMessageSection);
        
        // 서브컬렉션 아이템이 아닌 경우에만 서브컬렉션 버튼들 생성
        if (!isSubCollectionItem) {
            // 선택된 아이템에 따라 해당 서브컬렉션의 title들을 버튼으로 추가
            console.log('=== 서브컬렉션 선택 조건 체크 ===');
            console.log('item.id:', item.id);
            
            try {
            let collectionData = null;
            let collectionType = '';
            
            // 각 버튼별 서브컬렉션 조회
            if (item.id.toLowerCase() === 'ai' || item.id.toLowerCase().includes('ai')) {
                console.log('✅ AI 선택됨, ai-collection 데이터 로딩...');
                collectionData = await firebaseOperations.getAiCollectionList();
                collectionType = 'ai-collection';
                
            } else if (item.id === '네트워크 보안' || item.id.toLowerCase().includes('network')) {
                console.log('✅ 네트워크 보안 선택됨, network-collection 데이터 로딩...');
                collectionData = await firebaseOperations.getNetworkCollectionList();
                collectionType = 'network-collection';
                
            } else if (item.id === '디지털 인프라' || item.id.toLowerCase().includes('dx') || item.id.toLowerCase().includes('digital')) {
                console.log('✅ 디지털 인프라 선택됨, dx-collection 데이터 로딩...');
                collectionData = await firebaseOperations.getDxCollectionList();
                collectionType = 'dx-collection';
                
            } else if (item.id === '보안관제' || item.id.toLowerCase().includes('security')) {
                console.log('✅ 보안관제 선택됨, security-collection 데이터 로딩...');
                collectionData = await firebaseOperations.getSecurityCollectionList();
                collectionType = 'security-collection';
                
            } else {
                console.log('❌ 서브컬렉션이 없는 항목 선택됨');
            }
            
            // 데이터가 있으면 버튼들 추가
            if (collectionData && collectionData.success && collectionData.items && collectionData.items.length > 0) {
                console.log(`✅ ${collectionType} 버튼들 추가 시작...`);
                console.log('데이터:', collectionData);
                // AI 메시지 섹션에 버튼들 추가
                viewManager.addSubCollectionButtons(aiMessageSection, collectionData.items, collectionType);
            } else if (collectionData) {
                console.log(`❌ ${collectionType} 데이터가 없거나 조회 실패`);
                console.log('데이터 상세:', collectionData);
            }
            
            } catch (error) {
                console.error('❌ 서브컬렉션 데이터 로드 실패:', error);
            }
        } else {
            // 서브컬렉션 아이템인 경우 안내 섹션과 입력 폼 추가
            console.log('서브컬렉션 아이템 선택됨, 안내 섹션과 폼 추가:', item.title);
            viewManager.addGuidanceAndForm(aiMessageSection, item.title || item.id);
        }
        
        // 스크롤바만 업데이트 (위치 변경 없음)
        setTimeout(() => {
            scrollManager.updateScrollbar();
        }, 150);
    },

    // AI 메시지 섹션에 서브컬렉션 버튼들 추가 (범용 함수)
    addSubCollectionButtons: (aiMessageSection, items, collectionType) => {
        console.log(`${collectionType} 버튼들 추가:`, items);
        
        // 기존에 같은 타입의 버튼 컨테이너가 있다면 제거
        const existingContainer = aiMessageSection.querySelector(`.${collectionType}-buttons`);
        if (existingContainer) {
            console.log(`기존 ${collectionType} 버튼 컨테이너 제거`);
            existingContainer.remove();
        }
        
        // option-buttons 컨테이너 생성
        const buttonContainer = document.createElement('div');
        buttonContainer.className = `option-buttons ${collectionType}-buttons`;
        buttonContainer.style.marginTop = '12px';
        
        // 각 서브컬렉션 아이템을 버튼으로 생성
        items.forEach((item, index) => {
            console.log(`${collectionType} 아이템 ${index + 1} 버튼 생성:`, item);
            console.log(`title 필드: "${item.title}"`);
            
            const buttonElement = document.createElement('button');
            buttonElement.className = `option-button ${collectionType}-item`;
            buttonElement.dataset.subItemId = item.id;
            buttonElement.dataset.collectionType = collectionType;
            
            // title 필드 표시
            buttonElement.textContent = item.title || item.id;

            // 클릭 이벤트 추가
            buttonElement.addEventListener('click', () => {
                viewManager.handleSubCollectionItemClick(item, collectionType);
            });

            buttonContainer.appendChild(buttonElement);
        });
        
        // AI 메시지 섹션에 버튼 컨테이너 추가
        aiMessageSection.appendChild(buttonContainer);
    },

    // 서브컬렉션 아이템 클릭 처리 (범용 함수)
    handleSubCollectionItemClick: (item, collectionType) => {
        console.log(`${collectionType} item 클릭:`, item);
        
        // 선택된 아이템 하이라이트 (해당 컬렉션 타입만)
        document.querySelectorAll(`.${collectionType}-item`).forEach(el => {
            el.classList.remove('active');
        });
        document.querySelector(`[data-sub-item-id="${item.id}"][data-collection-type="${collectionType}"]`)?.classList.add('active');

        // 서브컬렉션 관련 이전 선택 내용들 제거 (서브컬렉션 버튼들 이후에 추가된 모든 섹션들 삭제)
        viewManager.clearSubCollectionContent();

        // 사용자 메시지를 채팅 히스토리에 추가
        viewManager.addUserMessageToChat(item.title || item.id);
        
        // AI 응답을 채팅 히스토리에 추가 (서브컬렉션 아이템임을 표시)
        viewManager.addAiResponseToChat(item, true);

        // 로그 저장
        firebaseOperations.saveChatLog({
            action: `select_${collectionType}_item`,
            details: `User selected ${collectionType} item: ${item.title || item.id}`
        });
    },

    // 사업문의 폼 표시 (선택된 항목 정보 포함)
    showBusinessForm: (selectedItem = null) => {
        elements.businessInfo.classList.add('hidden');
        elements.businessForm.classList.remove('hidden');
        currentView = 'business-form';

        // 선택된 항목이 있으면 폼에 반영
        if (selectedItem) {
            const userMessageTextarea = document.getElementById('userMessage');
            if (userMessageTextarea) {
                userMessageTextarea.value = `[${selectedItem.title}] 관련 문의\n\n`;
                userMessageTextarea.focus();
            }
        }

        // 스크롤바만 업데이트 (위치 변경 없음)
        setTimeout(() => {
            scrollManager.updateScrollbar();
        }, 100);
    },

    // 서브컬렉션 아이템 선택 후 안내 섹션과 입력 폼 추가
    addGuidanceAndForm: (aiMessageSection, selectedTitle) => {
        console.log('안내 섹션과 폼 추가:', selectedTitle);
        
        // 안내 섹션 생성 (Figma 디자인 기반)
        const guidanceSection = document.createElement('div');
        guidanceSection.className = 'guidance-section';
        guidanceSection.innerHTML = `
            <div class="guidance-container">
                <!-- 프로필 섹션 -->
                <div class="guidance-profile-section">
                    <!-- 프로필 이미지 -->
                    <div class="guidance-avatar">
                        <img src="https://www.figma.com/api/mcp/asset/9fe0a050-b7af-443f-85a4-4b6ab61544bf" alt="필라넷" class="guidance-avatar-img">
                    </div>
                    
                    <!-- 텍스트 정보 -->
                    <div class="guidance-profile-text">
                        <div class="guidance-time">${utils.getCurrentTime()}</div>
                        <div class="guidance-name">필라넷</div>
                    </div>
                </div>

                <!-- 선택된 서비스 버튼 -->
                <div class="guidance-service-button">
                    <div class="guidance-service-text">
                        <span class="service-name">${selectedTitle}</span> 
                        <span class="service-action">바로가기</span>
                    </div>
                    <div class="guidance-service-icon">
                        <img src="https://www.figma.com/api/mcp/asset/aaa42bab-f8dd-4e5b-8b9b-706fcc5a1126" alt="바로가기">
                    </div>
                </div>

                <!-- 안내 메시지 -->
                <div class="guidance-message-bubble">
                    <div class="guidance-message-text">
                        추가로 궁금한 내용이 있으신가요?<br>
                        정보를 남겨주시면 빠른 시일 내 연락 드리겠습니다.
                    </div>
                </div>
            </div>
        `;

        // 입력 폼 생성 (Figma 디자인 기반)
        const inquiryForm = document.createElement('div');
        inquiryForm.className = 'inquiry-form-section';
        inquiryForm.innerHTML = `
            <div class="inquiry-form-container">
                <form class="inquiry-form">
                    <!-- 이름 필드 -->
                    <div class="inquiry-form-field">
                        <label class="inquiry-form-label">이름</label>
                        <input type="text" name="inquiryName" required class="inquiry-form-input" placeholder="이름을 입력해주세요">
                    </div>

                    <!-- 회사명 필드 -->
                    <div class="inquiry-form-field">
                        <label class="inquiry-form-label">회사명</label>
                        <input type="text" name="inquiryCompany" required class="inquiry-form-input" placeholder="회사명을 입력해주세요">
                    </div>

                    <!-- 부서명 필드 -->
                    <div class="inquiry-form-field">
                        <label class="inquiry-form-label">부서명</label>
                        <input type="text" name="inquiryDepartment" class="inquiry-form-input" placeholder="부서명을 입력해주세요">
                    </div>

                    <!-- 직책 필드 -->
                    <div class="inquiry-form-field">
                        <label class="inquiry-form-label">직책</label>
                        <input type="text" name="inquiryPosition" class="inquiry-form-input" placeholder="직책을 입력해주세요">
                    </div>

                    <!-- 이메일 필드 -->
                    <div class="inquiry-form-field">
                        <label class="inquiry-form-label">이메일</label>
                        <input type="email" name="inquiryEmail" required class="inquiry-form-input" placeholder="이메일을 입력해주세요">
                    </div>

                    <!-- 개인정보 수집 동의 -->
                    <div class="inquiry-form-checkbox-section">
                        <div class="inquiry-checkbox-wrapper">
                            <input type="checkbox" name="privacyAgree" required class="inquiry-form-checkbox" id="privacyCheckbox">
                            <span class="inquiry-checkmark">
                                <img src="https://www.figma.com/api/mcp/asset/2529b6bb-cc3a-4d21-8f3e-1a20caba6e70" alt="check" class="check-icon">
                            </span>
                        </div>
                        <label for="privacyCheckbox" class="inquiry-form-checkbox-label">
                            <span id="privacyPolicyLink" class="inquiry-form-privacy-link">개인정보보정책</span> 동의
                        </label>
                    </div>

                    <!-- 문의하기 버튼 -->
                    <button type="submit" class="inquiry-submit-btn">
                        문의하기
                    </button>
                </form>
            </div>
        `;

        // AI 메시지 섹션에 안내 섹션과 폼 추가
        aiMessageSection.appendChild(guidanceSection);
        aiMessageSection.appendChild(inquiryForm);

        // 폼 제출 이벤트 리스너 추가
        const form = inquiryForm.querySelector('.inquiry-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            formHandlers.handleInquirySubmit(form, selectedTitle);
        });

        // 개인정보 정책 링크 클릭 이벤트 추가
        const privacyLink = inquiryForm.querySelector('#privacyPolicyLink');
        privacyLink.addEventListener('click', () => {
            modalManager.openPrivacyModal();
        });
    }
};

// 폼 핸들러들
const formHandlers = {
    // 사업문의 제출
    handleBusinessInquiry: async (event) => {
        event.preventDefault();
        
        const name = elements.userName.value.trim();
        const email = elements.userEmail.value.trim();
        const message = elements.userMessage.value.trim();
        
        // 입력값 검증
        if (!utils.validateInput(name, 2)) {
            utils.showErrorMessage(elements.businessForm, '이름을 2글자 이상 입력해주세요.');
            return;
        }
        
        if (!utils.validateEmail(email)) {
            utils.showErrorMessage(elements.businessForm, '올바른 이메일 주소를 입력해주세요.');
            return;
        }
        
        if (!utils.validateInput(message, 10)) {
            utils.showErrorMessage(elements.businessForm, '문의 내용을 10글자 이상 입력해주세요.');
            return;
        }
        
        // 로딩 상태 시작
        utils.toggleLoading(elements.submitInquiry, true);
        
        try {
            const result = await firebaseOperations.saveBussinessInquiry({
                name,
                email,
                message
            });
            
            if (result.success) {
                utils.showSuccessMessage(elements.businessForm, '문의가 성공적으로 접수되었습니다. 빠른 시일 내에 연락드리겠습니다.');
                utils.resetForm(elements.businessForm);
                
                // 채팅 로그 저장
                firebaseOperations.saveChatLog({
                    action: 'submit_business_inquiry',
                    details: `Business inquiry submitted by ${email}`
                });
            } else {
                utils.showErrorMessage(elements.businessForm, '문의 접수 중 오류가 발생했습니다. 다시 시도해주세요.');
            }
        } catch (error) {
            console.error('사업문의 제출 오류:', error);
            utils.showErrorMessage(elements.businessForm, '문의 접수 중 오류가 발생했습니다. 다시 시도해주세요.');
        } finally {
            utils.toggleLoading(elements.submitInquiry, false);
        }
    },
    
    // 뉴스레터 구독 제출
    handleNewsletterSubscription: async (event) => {
        event.preventDefault();
        
        const name = elements.subscriberName.value.trim();
        const email = elements.subscriberEmail.value.trim();
        const privacyAgreed = elements.privacyAgree.checked;
        
        // 입력값 검증
        if (!utils.validateInput(name, 2)) {
            utils.showErrorMessage(elements.newsletterForm, '이름을 2글자 이상 입력해주세요.');
            return;
        }
        
        if (!utils.validateEmail(email)) {
            utils.showErrorMessage(elements.newsletterForm, '올바른 이메일 주소를 입력해주세요.');
            return;
        }
        
        if (!privacyAgreed) {
            utils.showErrorMessage(elements.newsletterForm, '개인정보 처리방침에 동의해주세요.');
            return;
        }
        
        // 로딩 상태 시작
        utils.toggleLoading(elements.submitNewsletter, true);
        
        try {
            const result = await firebaseOperations.saveNewsletterSubscription({
                name,
                email,
                privacyAgreed
            });
            
            if (result.success) {
                utils.showSuccessMessage(elements.newsletterForm, '뉴스레터 구독이 완료되었습니다. 감사합니다!');
                utils.resetForm(elements.newsletterForm);
                
                // 채팅 로그 저장
                firebaseOperations.saveChatLog({
                    action: 'submit_newsletter_subscription',
                    details: `Newsletter subscription by ${email}`
                });
            } else {
                utils.showErrorMessage(elements.newsletterForm, '구독 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
            }
        } catch (error) {
            console.error('뉴스레터 구독 오류:', error);
            utils.showErrorMessage(elements.newsletterForm, '구독 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
        } finally {
            utils.toggleLoading(elements.submitNewsletter, false);
        }
    },

    // 새로운 뉴스레터 구독 제출
    handleNewsletterFormSubmit: async (event) => {
        event.preventDefault();
        
        const email = elements.newsletterEmail.value.trim();
        const privacyConsent = elements.newsletterPrivacyConsent.checked;
        const marketingConsent = elements.newsletterMarketingConsent.checked;
        
        // 입력값 검증
        if (!utils.validateEmail(email)) {
            utils.showErrorMessage(elements.newsletterForm, '올바른 이메일 주소를 입력해주세요.');
            return;
        }
        
        if (!privacyConsent) {
            utils.showErrorMessage(elements.newsletterForm, '개인정보 수집에 동의해주세요.');
            return;
        }
        
        // 로딩 상태 시작
        utils.toggleLoading(elements.submitNewsletter, true);
        
        try {
            const result = await firebaseOperations.saveNewsletterSubscription({
                email,
                privacyConsent,
                marketingConsent
            });
            
            if (result.success) {
                utils.showSuccessMessage(elements.newsletterForm, '뉴스레터 구독이 완료되었습니다. 감사합니다!');
                // 폼 초기화
                elements.newsletterEmail.value = '';
                elements.newsletterPrivacyConsent.checked = false;
                elements.newsletterMarketingConsent.checked = false;
                
                // 로그 저장
                firebaseOperations.saveChatLog({
                    action: 'newsletter_form_subscription_success',
                    details: `Newsletter form subscription by ${email}`
                });
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('뉴스레터 구독 실패:', error);
            utils.showErrorMessage(elements.newsletterForm, '구독 신청 중 오류가 발생했습니다. 다시 시도해 주세요.');
        } finally {
            // 로딩 상태 종료
            utils.toggleLoading(elements.submitNewsletter, false);
        }
    },

    // 서브컬렉션 상담 폼 제출 처리
    handleInquirySubmit: async (form, selectedService) => {
        console.log('상담 폼 제출:', selectedService);
        
        const formData = new FormData(form);
        const inquiryData = {
            name: formData.get('inquiryName'),
            company: formData.get('inquiryCompany'),
            department: formData.get('inquiryDepartment') || '',
            position: formData.get('inquiryPosition') || '',
            email: formData.get('inquiryEmail'),
            selectedService: selectedService,
            privacyAgreed: formData.get('privacyAgree') === 'on'
        };

        // 유효성 검사
        if (!inquiryData.name || inquiryData.name.length < 2) {
            alert('이름을 2글자 이상 입력해주세요.');
            return;
        }

        if (!inquiryData.company || inquiryData.company.length < 2) {
            alert('회사명을 입력해주세요.');
            return;
        }

        if (!inquiryData.email || !utils.validateEmail(inquiryData.email)) {
            alert('올바른 이메일 주소를 입력해주세요.');
            return;
        }

        if (!inquiryData.privacyAgreed) {
            alert('개인정보 수집에 동의해주세요.');
            return;
        }

        // 제출 버튼 로딩 상태로 변경
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = '제출 중...';
        submitButton.disabled = true;

        try {
            // Firebase의 contact-forms 컬렉션에 상담 신청 데이터 저장
            const result = await firebaseOperations.saveContactForm(inquiryData);
            
            if (result.success) {
                // 성공 메시지 표시
                alert('상담 신청이 완료되었습니다. 담당자가 빠른 시일 내에 연락드리겠습니다.');
                
                // 폼 초기화
                form.reset();
                
                // 로그 저장
                firebaseOperations.saveChatLog({
                    action: 'submit_contact_form',
                    details: `Contact form submitted for ${selectedService} by ${inquiryData.email} (ID: ${result.id})`
                });
            } else {
                throw new Error(result.error || '저장 실패');
            }
        } catch (error) {
            console.error('상담 신청 제출 실패:', error);
            alert('상담 신청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            // 버튼 상태 복구
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }
};

// 모달 관리
const modalManager = {
    // 개인정보 수집 모달 열기
    openPrivacyModal: () => {
        // 다른 모달 먼저 닫기
        elements.marketingModal.classList.add('hidden');
        elements.privacyModal.classList.remove('hidden');
        
        // Firebase 로그 저장
        firebaseOperations.saveChatLog({
            action: 'open_privacy_modal',
            details: 'User opened privacy policy modal'
        });
    },
    
    // 마케팅 모달 열기
    openMarketingModal: () => {
        // 다른 모달 먼저 닫기
        elements.privacyModal.classList.add('hidden');
        elements.marketingModal.classList.remove('hidden');
        
        // Firebase 로그 저장
        firebaseOperations.saveChatLog({
            action: 'open_marketing_modal',
            details: 'User opened marketing consent modal'
        });
    },
    
    // 개인정보 수집 모달 닫기
    closePrivacyModal: () => {
        elements.privacyModal.classList.add('hidden');
        
        // Firebase 로그 저장
        firebaseOperations.saveChatLog({
            action: 'close_privacy_modal',
            details: 'User closed privacy policy modal'
        });
    },
    
    // 마케팅 모달 닫기
    closeMarketingModal: () => {
        elements.marketingModal.classList.add('hidden');
        
        // Firebase 로그 저장
        firebaseOperations.saveChatLog({
            action: 'close_marketing_modal',
            details: 'User closed marketing consent modal'
        });
    },
    
    // 모달 외부 클릭시 닫기
    handleOutsideClick: (event) => {
        const privacyModal = elements.privacyModal;
        const marketingModal = elements.marketingModal;
        
        // 모달 내용을 클릭한 경우가 아니라면 모달 닫기
        if (!privacyModal.contains(event.target) && !marketingModal.contains(event.target)) {
            modalManager.closeAllModals();
        }
    },
    
    // 모든 모달 닫기
    closeAllModals: () => {
        elements.privacyModal.classList.add('hidden');
        elements.marketingModal.classList.add('hidden');
    }
};

// 스크롤 관리
const scrollManager = {
    updateScrollbar: () => {
        const scrollArea = elements.chatScrollArea;
        const scrollTop = scrollArea.scrollTop;
        const scrollHeight = scrollArea.scrollHeight;
        const clientHeight = scrollArea.clientHeight;
        
        if (scrollHeight <= clientHeight) {
            elements.scrollbarThumb.style.display = 'none';
            return;
        }
        
        elements.scrollbarThumb.style.display = 'block';
        
        const thumbHeight = Math.max(30, (clientHeight / scrollHeight) * 480);
        const thumbTop = (scrollTop / (scrollHeight - clientHeight)) * (480 - thumbHeight);
        
        elements.scrollbarThumb.style.height = thumbHeight + 'px';
        elements.scrollbarThumb.style.transform = `translateY(${thumbTop}px)`;
    }
};

// 이벤트 리스너 등록
const initEventListeners = () => {
    // 뒤로가기 버튼
    elements.backButton?.addEventListener('click', viewManager.showMainView);
    
    // 옵션 버튼들
    elements.businessInquiry?.addEventListener('click', () => {
        viewManager.showBusinessInquiry().catch(console.error);
    });
    elements.recruitment?.addEventListener('click', () => {
        viewManager.showRecruitment().catch(console.error);
    });
    elements.newsletter?.addEventListener('click', viewManager.showNewsletter);
    
    // 폼 제출
    elements.submitInquiry?.addEventListener('click', formHandlers.handleBusinessInquiry);
    elements.submitNewsletter?.addEventListener('click', formHandlers.handleNewsletterFormSubmit);
    
    // 외부 링크
    elements.moreInfo?.addEventListener('click', () => {
        window.open('https://phylanet.com/infrastructure-security', '_blank');
        firebaseOperations.saveChatLog({
            action: 'click_infrastructure_security',
            details: 'User clicked infrastructure security link'
        });
    });
    
    elements.careerPage?.addEventListener('click', () => {
        window.open('https://www.jobkorea.co.kr/Recruit/Co_Read/Recruit/C/27125758', '_blank');
        firebaseOperations.saveChatLog({
            action: 'click_recruitment_page',
            details: 'User clicked recruitment page link - JobKorea'
        });
    });
    
    elements.newsletterPage?.addEventListener('click', () => {
        window.open('https://phylanet.com/newsletter', '_blank');
        firebaseOperations.saveChatLog({
            action: 'click_newsletter_page',
            details: 'User clicked newsletter page link'
        });
    });
    
    // 모달 이벤트 리스너
    elements.privacyLink?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        modalManager.openPrivacyModal();
    });
    
    elements.marketingLink?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        modalManager.openMarketingModal();
    });
    
    // 문서 클릭시 모달 외부 클릭 감지
    document.addEventListener('click', modalManager.handleOutsideClick);
    
    // 모달 내용 클릭시 전파 방지 (모달이 닫히지 않도록)
    elements.privacyModal?.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    elements.marketingModal?.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    // ESC 키로 모달 닫기
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modalManager.closeAllModals();
        }
    });
    
    // 스크롤 이벤트
    elements.chatScrollArea?.addEventListener('scroll', scrollManager.updateScrollbar);
    
    // 체크박스 커스텀 동작
    elements.privacyAgree?.addEventListener('change', (e) => {
        const checkIcon = e.target.nextElementSibling.querySelector('.check-icon');
        if (checkIcon) {
            checkIcon.style.opacity = e.target.checked ? '1' : '0';
        }
    });
    
    // Enter 키로 폼 제출
    elements.userMessage?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            formHandlers.handleBusinessInquiry(e);
        }
    });
    
    elements.subscriberEmail?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            formHandlers.handleNewsletterSubscription(e);
        }
    });

    // 뉴스레터 이메일 입력 이벤트 (실시간 저장)
    elements.newsletterEmail?.addEventListener('input', (e) => {
        const email = e.target.value.trim();
        console.log('뉴스레터 이메일 입력:', email);
        
        // 디바운싱된 자동 저장
        utils.debounceEmailSave(email);
        
        // 실시간 유효성 검사 (선택사항)
        if (email && !utils.validateEmail(email)) {
            console.log('유효하지 않은 이메일 형식');
        }
    });

    // 뉴스레터 이메일 포커스 아웃 시 즉시 저장
    elements.newsletterEmail?.addEventListener('blur', async (e) => {
        const email = e.target.value.trim();
        if (email && utils.validateEmail(email)) {
            console.log('이메일 포커스 아웃 - 즉시 저장:', email);
            try {
                const result = await firebaseOperations.saveNewsletterEmailTemp(email);
                if (result.success) {
                    console.log('이메일 즉시 저장 성공:', email);
                }
            } catch (error) {
                console.error('이메일 즉시 저장 실패:', error);
            }
        }
    });

    // 뉴스레터 이메일 Enter 키 이벤트
    elements.newsletterEmail?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const email = e.target.value.trim();
            if (email && utils.validateEmail(email)) {
                // Enter 키로 즉시 저장
                firebaseOperations.saveNewsletterEmailTemp(email);
                console.log('Enter 키로 이메일 저장:', email);
            }
        }
    });
};

// 세션 관리
const sessionManager = {
    initSession: () => {
        if (!sessionStorage.getItem('chatSessionId')) {
            sessionStorage.setItem('chatSessionId', 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9));
        }
        
        // 페이지 로드 로그
        firebaseOperations.saveChatLog({
            action: 'page_load',
            details: 'Chatbot page loaded'
        });
    }
};

// 앱 초기화
const initApp = () => {
    console.log('🚀 initApp 함수 시작');
    try {
        // 세션 초기화
        sessionManager.initSession();
        console.log('✅ 세션 초기화 완료');
        
        // 이벤트 리스너 등록
        initEventListeners();
        console.log('✅ 이벤트 리스너 등록 완료');
        
        // 초기 스크롤바 설정
        scrollManager.updateScrollbar();
        console.log('✅ 스크롤바 설정 완료');
        
        // 모든 시간과 날짜를 현재로 업데이트
        console.log('⏰ 타임스탬프 업데이트 시작');
        updateAllTimestamps();
        
        // 윈도우 리사이즈 이벤트
        window.addEventListener('resize', scrollManager.updateScrollbar);
        
        console.log('필라넷 챗봇이 성공적으로 초기화되었습니다.');
        
    } catch (error) {
        console.error('앱 초기화 오류:', error);
    }
};

// DOM 로드 완료 시 앱 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// DOM이 완전히 로드된 후 타임스탬프 업데이트 (추가 안전장치)
document.addEventListener('DOMContentLoaded', function() {
    console.log('📅 DOMContentLoaded - 타임스탬프 업데이트');
    // 약간의 지연 후 실행하여 다른 초기화가 완료된 후 실행되도록 함
    setTimeout(() => {
        updateAllTimestamps();
    }, 100);
});

// 전역 객체로 내보내기 (디버깅용)
window.PhylanetChatbot = {
    viewManager,
    formHandlers,
    firebaseOperations,
    modalManager,
    utils,
    updateAllTimestamps, // 디버깅용으로 노출
    getCurrentDate,
    getCurrentTime,
    currentView: () => currentView,
    chatData: () => chatData
};