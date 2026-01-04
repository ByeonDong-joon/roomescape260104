/**
 * 3D 회전 자물쇠 생성 함수
 * @param {string} targetId - 자물쇠가 들어갈 div의 ID
 * @param {Array} answer - 정답 배열 (숫자 또는 문자)
 * @param {string} type - 'num' (숫자) 또는 'char' (알파벳)
 * @param {Function} callback - 정답 시 실행할 콜백 함수
 */
function createLock(targetId, answer, type, callback) {
    const container = document.getElementById(targetId);
    if (!container) {
        console.error(`Element with id "${targetId}" not found`);
        return;
    }

    const currentCode = new Array(answer.length).fill(type === 'char' ? 'A' : 0);
    let isUnlocked = false;

    // 문자열 타입일 경우 알파벳 배열, 아니면 숫자 0-9
    const items = type === 'char'
        ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']
        : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    // 각 다이얼 생성
    answer.forEach((_, idx) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'dial-wrapper';

        const dial = document.createElement('div');
        dial.className = 'dial';

        // 3D 회전을 위한 원통 구조 계산
        const theta = 360 / items.length;
        const radius = Math.round((80 / 2) / Math.tan(Math.PI / items.length));

        // 각 숫자/문자를 원통 표면에 배치
        items.forEach((val, i) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'number';
            itemDiv.innerText = val;
            itemDiv.style.transform = `rotateX(${i * -theta}deg) translateZ(${radius}px)`;
            dial.appendChild(itemDiv);
        });

        wrapper.appendChild(dial);
        container.appendChild(wrapper);

        // 드래그 이벤트 변수
        let startY = 0;
        let currentRotation = 0;
        let isDragging = false;

        // 드래그 시작
        const handleStart = (y) => {
            if (isUnlocked) return;
            isDragging = true;
            startY = y;
            wrapper.style.cursor = 'grabbing';
        };

        // 드래그 종료
        const handleEnd = () => {
            if (!isDragging || isUnlocked) return;
            isDragging = false;
            wrapper.style.cursor = 'grab';

            // 스냅: 가장 가까운 항목으로 정렬
            const oneStep = theta;
            const remainder = currentRotation % oneStep;

            if (Math.abs(remainder) > oneStep / 2) {
                currentRotation += (remainder > 0 ? oneStep - remainder : -oneStep - remainder);
            } else {
                currentRotation -= remainder;
            }

            dial.style.transition = 'transform 0.3s ease-out';
            dial.style.transform = `translateZ(-${radius}px) rotateX(${currentRotation}deg)`;

            // 현재 선택된 값 계산
            let rawIndex = Math.round(currentRotation / theta) % items.length;
            let finalIndex = rawIndex >= 0 ? rawIndex : items.length + rawIndex;
            currentCode[idx] = items[finalIndex];

            // 정답 확인
            setTimeout(checkAnswer, 100);
        };

        // 드래그 중 이동
        const handleMove = (y) => {
            if (!isDragging || isUnlocked) return;
            const dy = y - startY;
            currentRotation -= dy * 0.5; // 회전 감도
            dial.style.transition = 'none';
            dial.style.transform = `translateZ(-${radius}px) rotateX(${currentRotation}deg)`;
            startY = y;
        };

        // 마우스 이벤트
        wrapper.addEventListener('mousedown', e => {
            e.preventDefault();
            handleStart(e.clientY);
        });

        window.addEventListener('mouseup', handleEnd);
        window.addEventListener('mousemove', e => handleMove(e.clientY));

        // 터치 이벤트 (모바일 지원)
        wrapper.addEventListener('touchstart', e => {
            e.preventDefault();
            handleStart(e.touches[0].clientY);
        }, { passive: false });

        window.addEventListener('touchend', handleEnd);
        window.addEventListener('touchmove', e => {
            e.preventDefault();
            handleMove(e.touches[0].clientY);
        }, { passive: false });
    });

    // 중앙 빨간 선 (정렬 가이드)
    const line = document.createElement('div');
    line.className = 'highlight-bar';
    container.style.position = 'relative';
    container.appendChild(line);

    // 정답 확인 함수
    function checkAnswer() {
        if (isUnlocked) return;

        // 정답 비교 (타입에 따라 적절히 변환)
        let isMatch;
        if (type === 'char') {
            isMatch = currentCode.join('') === answer.join('');
        } else {
            isMatch = currentCode.join('') == answer.join('');
        }

        if (isMatch) {
            isUnlocked = true;

            // 성공 애니메이션
            const dials = container.querySelectorAll('.dial-wrapper');
            dials.forEach((dial, i) => {
                setTimeout(() => {
                    dial.style.borderColor = '#2ecc71';
                    dial.style.boxShadow = '0 0 20px rgba(46, 204, 113, 0.8)';
                }, i * 100);
            });

            // 콜백 실행
            setTimeout(() => {
                callback();
            }, dials.length * 100 + 200);
        }
    }
}
