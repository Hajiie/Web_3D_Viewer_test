import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

// --- HTML 생성을 위한 헬퍼 함수 ---

// 일상점검 패널 HTML 생성 (팝업용)
function createDailyInspectionPanel(d) {
    const data = (key) => d[key.toLowerCase()] || '-';
    const rawDate = data('ispc_dates'); // 예: "20240319"
    let ispcDate = 'N/A';
    if (rawDate && rawDate.length === 8) {
        const formattedDate = `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`;
        const dateObj = new Date(formattedDate);
        if (!isNaN(dateObj)) {
            ispcDate = dateObj.getFullYear();
        }
    } else if (rawDate) { // 날짜 형식이 아니더라도 입력된 값이 있으면 년도로 사용
        ispcDate = rawDate.substring(0,4);
    }

    return `
        <div class="maintenance-panel">      
            <div class="maintenance-panel-header">
                <span>${ispcDate}년도 일상점검 결과</span>
                <button class="remove-panel-btn">×</button>
            </div>
            <div class="maintenance-panel-content">
                <div class="info-row"><span class="info-key">시설물 통합 ID</span><span class="info-value">${data('fclts_intg_id')}</span></div>
                <div class="info-row"><span class="info-key">점검일</span><span class="info-value">${data('ispc_dates')}</span></div>
                <div class="info-row"><span class="info-key">점검자</span><span class="info-value">${data('inpc_emno')}</span></div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">비탈면상태</button>
                    <div class="sub-accordion-content"><p>${data('slp_stat_cd')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">점검결과</button>
                    <div class="sub-accordion-content"><p>${data('slp_ispc_rslt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">점검자소견</button>
                    <div class="sub-accordion-content"><p>${data('inpc_opin_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">조치내역</button>
                    <div class="sub-accordion-content"><p>${data('slp_ispc_rslt_task')}</p></div>
                </div>
                <div class="info-row">
                    <span class="info-key">점검필요여부</span>
                    <span class="info-value radio-group">
                        <label><input type="radio" name="ispc-ncsr-${data('dain_id') || Date.now()}" value="yes" ${data('ispc_ncsr_yn') === 'Y' ? 'checked' : ''}> Yes</label>
                        <label><input type="radio" name="ispc-ncsr-${data('dain_id') || Date.now()}" value="no" ${data('ispc_ncsr_yn') !== 'Y' ? 'checked' : ''}> No</label>
                    </span>
                </div>
                <div class="info-row">
                    <span class="info-key">계측기점검여부</span>
                    <span class="info-value radio-group">
                        <label><input type="radio" name="meas-ispc-${data('dain_id') || Date.now()}" value="yes" ${data('meas_ispc_yn') === 'Y' ? 'checked' : ''}> Yes</label>
                        <label><input type="radio" name="meas-ispc-${data('dain_id') || Date.now()}" value="no" ${data('meas_ispc_yn') !== 'Y' ? 'checked' : ''}> No</label>
                    </span>
                </div>
            </div>
        </div>
    `;
}

// 정기점검 패널 HTML 생성 (팝업용)
function createRegularInspectionPanel(d) {
    const data = (key) => d[key.toLowerCase()] || '-';
    const rawDate = data('ispc_strt_dates');
    let ispcDate = 'N/A';
    if (rawDate && rawDate.length === 8) {
        const formattedDate = `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`;
        const dateObj = new Date(formattedDate);
        if (!isNaN(dateObj)) {
            ispcDate = dateObj.getFullYear();
        }
    } else if (rawDate) {
        ispcDate = rawDate.substring(0,4);
    }

    return `
        <div class="maintenance-panel">
            <div class="maintenance-panel-header">
                <span>${ispcDate}년도 정기점검 결과</span>
                <button class="remove-panel-btn">×</button>
            </div>
            <div class="maintenance-panel-content">
                <div class="info-row"><span class="info-key">시설물 통합 ID</span><span class="info-value">${data('fclts_intg_id')}</span></div>
                <div class="info-row"><span class="info-key">점검기관</span><span class="info-value">${data('ispc_inst_cd')}</span></div>
                <div class="info-row"><span class="info-key">점검기관상세내용</span><span class="info-value">${data('ispc_inst_detl_ctnt')}</span></div>
                <div class="info-row"><span class="info-key">점검자명</span><span class="info-value">${data('inpc_nm')}</span></div>
                <div class="info-row"><span class="info-key">점검시작일자</span><span class="info-value">${data('ispc_strt_dates')}</span></div>
                <div class="info-row"><span class="info-key">점검기간일수</span><span class="info-value">${data('ispc_term_days')}</span></div>
                <div class="info-row"><span class="info-key">상태평가등급</span><span class="info-value">${data('stat_eval_grad_cd')}</span></div>
                <div class="info-row"><span class="info-key">안전성평가등급</span><span class="info-value">${data('saft_eval_grad_cd')}</span></div>
                <div class="info-row"><span class="info-key">종합평가등급</span><span class="info-value">${data('ovrl_eval_grad_cd')}</span></div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">사면점검결과내용</button>
                    <div class="sub-accordion-content"><p>${data('slp_ispc_rslt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">점검담당자소견내용</button>
                    <div class="sub-accordion-content"><p>${data('ispc_prch_opin_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">붕괴징후 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_cllps_sign_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">붕괴현황 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_cllps_stat_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">보강시설 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_rinfc_fclt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">보호시설 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_protc_fclt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">안전시설 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_safe_fclt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">녹화시설 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_grnw_fclt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">배수시설(우기중점) 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_drain_fclt_ctnt')}</p></div>
                </div>
                <div class="info-accordion">
                    <button class="sub-accordion-header">기타(해빙기중점) 점검결과</button>
                    <div class="sub-accordion-content"><p>${data('ispc_etc_spct_ctnt')}</p></div>
                </div>
            </div>
        </div>
    `;
}

// 일상점검 카드 HTML 생성 (탭 화면용)
function createDailyInspectionCard(d) {
    const data = (key) => d[key.toLowerCase()] || '-';
    const inspectionData = JSON.stringify(d).replace(/'/g, "\\'");

    return `
        <div class="inspection-card" data-type="daily" data-inspection='${inspectionData}'>
            <div class="card-info-row">
                <span class="card-info-key">점검일:</span>
                <span class="card-info-value">${data('ispc_dates')}</span>
            </div>
            <div class="card-info-row">
                <span class="card-info-key">점검결과:</span>
                <span class="card-info-value">${data('slp_ispc_rslt_ctnt')}</span>
            </div>
        </div>
    `;
}

// 정기점검 카드 HTML 생성 (탭 화면용)
function createRegularInspectionCard(d) {
    const data = (key) => d[key.toLowerCase()] || '-';
    const inspectionData = JSON.stringify(d).replace(/'/g, "\\'");

    return `
        <div class="inspection-card" data-type="regular" data-inspection='${inspectionData}'>
            <div class="card-info-row">
                <span class="card-info-key">점검일:</span>
                <span class="card-info-value">${data('ispc_strt_dates')}</span>
            </div>
            <div class="card-info-row">
                <span class="card-info-key">사면점검결과내용:</span>
                <span class="card-info-value">${data('slp_ispc_rslt_ctnt')}</span>
            </div>
        </div>
    `;
}


// 페이지 로드가 완료된 후 모든 스크립트 실행
window.addEventListener('load', () => {

    // --- UI 업데이트 함수 ---
    function updateUI(data) {
        // Helper to reset all facility detail fields
        const resetFacilityDetails = () => {
            const detailSections = ['grac', 'robo', 'nail', 'infa', 'fapr', 'drfa', 'reme'];
            detailSections.forEach(prefix => {
                const elements = document.querySelectorAll(`[id^="${prefix}-"]`);
                elements.forEach(el => {
                    if (el.tagName === 'INPUT' && el.type === 'radio') {
                        // Find and check the 'no' or 'N' option if it exists
                        const noRadio = document.querySelector(`input[name="${el.name}"][value="no"], input[name="${el.name}"][value="N"]`);
                        if (noRadio) noRadio.checked = true;
                    } else {
                        el.textContent = '-';
                    }
                });
            });
        };

        // data가 없거나 비어있으면 모든 필드를 초기화
        if (!data) {
            document.querySelectorAll('.info-value').forEach(el => {
                if (el.children.length === 0) {
                    el.textContent = '-';
                }
            });
            document.querySelectorAll('input[type="radio"][value="no"]').forEach(radio => radio.checked = true);
            document.querySelectorAll('.sub-accordion-content p').forEach(p => p.textContent = '-');
            
            resetFacilityDetails(); // Reset facility specific details

            // 카드 목록도 비움
            const dailyList = document.querySelector('#daily-inspections-content .card-list');
            const regularList = document.querySelector('#regular-inspections-content .card-list');
            if(dailyList) dailyList.innerHTML = '';
            if(regularList) regularList.innerHTML = '';
            return;
        }

        // --- 헬퍼 함수 ---
        const setInfo = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value || '-';
        };
        const setRadio = (name, value) => {
            const targetValue = (value === 'Y' || value === 'yes') ? 'yes' : 'no';
            const radio = document.querySelector(`input[name="${name}"][value="${targetValue}"]`);
            if (radio) radio.checked = true;
        };

        // --- 기본 정보 (사면, 관할, 특성) ---
        if (data.basicInfo) {
            const basicData = data.basicInfo;
            const d = (key) => basicData[key.toLowerCase()] || '-';

            // 사면정보
            setInfo('info-intg-id1', d('FCLTS_INTG_ID'));
            setRadio('fms-target', d('FSSL_APLY_YN'));
            setRadio('obsrv-target', d('OBSRV_TRGT_YN'));
            setRadio('dsgng-aply', d('ETRS_DSGNG_APLY_YN'));

            // 관할정보
            setInfo('info-intg-id2', d('FCLTS_INTG_ID'));
            setInfo('info-hdqr', d('PBUS_JRSD_HDQR_CD'));
            setInfo('info-mtnof', d('PBUS_JRSD_MTNOF_CD'));
            setInfo('info-route-cd', d('PBUS_ROUTE_CD'));
            setInfo('info-drve-drct', d('PBUS_DRVE_DRCT_CD'));
            setInfo('info-stpnt-xcord', d('GPS_STPNT_XCORD'));
            setInfo('info-stpnt-ycord', d('GPS_STPNT_YCORD'));
            setInfo('info-edpnt-xcord', d('GPS_EDPNT_XCORD'));
            setInfo('info-edpnt-ycord', d('GPS_EDPNT_YCORD'));
            setInfo('info-stpnt-cd', d('ADDG_STPNT_CD'));
            setInfo('info-edpnt-cd', d('ADDG_EDPNT_CD'));
            setInfo('info-daly-trfv', d('DALY_TRFV'));
            setInfo('info-crgw-cnt', d('CRGW_CNT'));

            // 특성정보
            setInfo('info-intg-id3', d('FCLTS_INTG_ID'));
            setInfo('info-slp-height', d('SLP_HGHT'));
            setInfo('info-plne-fgrne', d('PLNE_FGRNE_CD'));
            setInfo('info-lngtd-fgrne', d('LNGTD_FGRNE_CD'));
            setInfo('info-slp-extns', d('SLP_EXTNS_DSTNE'));
            setInfo('info-slop-val', d('SLOP_VAL'));
            setInfo('info-slp-spds', d('SLP_SPDS'));
            setInfo('info-slp-drct', d('SLP_DRCT_VAL'));
            setInfo('info-slp-type', d('SLP_TYPE_CLSS_CD'));
            setInfo('info-upslp-tpgr', d('UPSLP_TPGR_CD'));
            setInfo('info-upslp-slop', d('UPSLP_SLOP_VAL'));
            setInfo('info-stps-cnt', d('STPS_CNT'));
            setInfo('info-strc-type', d('UP_STRC_TYPE_CD'));
            setInfo('info-strc-dstne', d('UP_STRC_DSTNE'));
            setInfo('info-ctmt-tpgr', d('CTMT_TPGR_CD'));
            setRadio('srwt-ocrn', d('SRWT_OCRN_YN'));
        }

        // --- 시설물 세부 정보 ---
        if (data.facilityDetails) {
            const details = data.facilityDetails;

            // Helper to populate a section based on data
            const populateSection = (sectionData, prefix) => {
                if (!sectionData) return;
                for (const key in sectionData) {
                    const value = sectionData[key];
                    // HTML ID는 'prefix-column-name' 형식으로 가정 (e.g., grac-upcn-crpr-nm)
                    const elementId = `${prefix}-${key.toLowerCase().replace(/_/g, '-')}`;
                    
                    // 키 이름으로 라디오 버튼 여부 판단 (_yn, _xn)
                    if (key.toLowerCase().endsWith('_yn') || key.toLowerCase().endsWith('_xn')) {
                        // 라디오 버튼 그룹의 name이 elementId와 같다고 가정
                        setRadio(elementId, value);
                    } else {
                        setInfo(elementId, value);
                    }
                }
            };
            
            populateSection(details.grac, 'grac'); // 그라운드 앵커
            populateSection(details.robo, 'robo'); // 락볼트
            populateSection(details.nail, 'nail'); // 네일
            populateSection(details.infa, 'infa'); // 점검시설
            populateSection(details.fapr, 'fapr'); // 낙석방지시설
            populateSection(details.drfa, 'drfa'); // 배수시설
            populateSection(details.reme, 'reme'); // 보강공법
        }

        // --- 유지관리 이력 카드 동적 생성 ---
        const dailyList = document.querySelector('#daily-inspections-content .card-list');
        const regularList = document.querySelector('#regular-inspections-content .card-list');
        dailyList.innerHTML = '';
        regularList.innerHTML = '';

        if (data.dailyInspections && data.dailyInspections.length > 0) {
            data.dailyInspections.forEach(inspection => {
                const cardHtml = createDailyInspectionCard(inspection);
                dailyList.insertAdjacentHTML('beforeend', cardHtml);
            });
        }
        if (data.regularInspections && data.regularInspections.length > 0) {
            data.regularInspections.forEach(inspection => {
                const cardHtml = createRegularInspectionCard(inspection);
                regularList.insertAdjacentHTML('beforeend', cardHtml);
            });
        }
    }


    // --- UI 요소 가져오기 ---
    const loadingOverlay = document.getElementById('loading-overlay');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const viewerContainer = document.getElementById('viewer-container');

    // 1. 기본 씬 설정
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeeeeee);

    const camera = new THREE.PerspectiveCamera(75, viewerContainer.clientWidth / viewerContainer.clientHeight, 0.1, 1000);
    camera.position.set(5, 5, 5);

    const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#viewer'), antialias: true });
    renderer.setSize(viewerContainer.clientWidth, viewerContainer.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // 2. 조명 추가
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1).normalize();
    scene.add(directionalLight);

    // 3. 컨트롤 설정
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableRotate = false;
    controls.enablePan = false;

    // 4. 모델 로더
    const fbxLoader = new FBXLoader();
    const fileInput = document.getElementById('file-input');
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        loadingOverlay.style.display = 'flex';
        fbxLoader.load(url, (object) => {
            loadingOverlay.style.display = 'none';
            const previousModel = scene.getObjectByName('loaded_model');
            if (previousModel) scene.remove(previousModel);
            object.name = 'loaded_model';
            object.rotation.x = -Math.PI / 2;
            scene.add(object);
            
            const box = new THREE.Box3().setFromObject(object);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const fov = camera.fov * (Math.PI / 180);
            const cameraDistance = Math.abs(maxDim / 2 / Math.tan(fov));
            camera.position.set(center.x, center.y + cameraDistance / 2, center.z + cameraDistance);
            camera.lookAt(center);
            controls.target.copy(center);
            controls.update();
            camera.far = cameraDistance * 3;
            camera.updateProjectionMatrix();
        }, (xhr) => {
            const percent = (xhr.loaded / xhr.total) * 100;
            progressBar.style.width = percent + '%';
            progressText.textContent = `${Math.round(xhr.loaded/1024/1024)}MB / ${Math.round(xhr.total/1024/1024)}MB (${Math.round(percent)}%)`;
        }, (error) => {
            console.error(error);
            loadingOverlay.style.display = 'none';
        });
    });

    // 5. 레이캐스팅
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let highlightedObjects = [];
    const highlightMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, transparent: true, opacity: 0.5 });
    let originalMaterials = new Map();

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    const rotationSpeed = 0.002;
    let isDragging = false;

    renderer.domElement.addEventListener('mousedown', (e) => {
        if (e.button === 2) renderer.domElement.requestPointerLock();
    });
    window.addEventListener('mouseup', (e) => {
        if (e.button === 2 && document.pointerLockElement) document.exitPointerLock();
        setTimeout(() => { isDragging = false; }, 10);
    });
    renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
    renderer.domElement.addEventListener('mousemove', (e) => {
        if (document.pointerLockElement === renderer.domElement) {
            isDragging = true;
            euler.setFromQuaternion(camera.quaternion);
            euler.y -= e.movementX * rotationSpeed;
            euler.x -= e.movementY * rotationSpeed;
            euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.x));
            camera.quaternion.setFromEuler(euler);
            const lookAtPoint = new THREE.Vector3();
            camera.getWorldDirection(lookAtPoint);
            controls.target.copy(camera.position).add(lookAtPoint);
        }
    });

    window.addEventListener('click', (event) => {
        if (!viewerContainer.contains(event.target) || isDragging) return;

        const rect = viewerContainer.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const model = scene.getObjectByName('loaded_model');
        const intersects = model ? raycaster.intersectObject(model, true) : [];

        // Clear previous highlights
        highlightedObjects.forEach(obj => {
            if (originalMaterials.has(obj)) {
                obj.material = originalMaterials.get(obj);
            }
        });
        highlightedObjects = [];
        originalMaterials.clear();
        updateUI(null);

        if (intersects.length > 0) {
            const firstIntersected = intersects[0].object;
            if (firstIntersected.isMesh) {
                const fcltsObjcId = firstIntersected.id; // Use object's internal ID

                if (fcltsObjcId) {
                    console.log(`[DEBUG] Clicked object ID: "${fcltsObjcId}"`);
                    
                    // Use relative path for Vercel deployment
                    fetch(`/api/facility/${fcltsObjcId}`)
                        .then(response => {
                            if (!response.ok) {
                                if (response.status === 404) {
                                    console.warn(`[DEBUG] No data found for fclts_objc_id: ${fcltsObjcId}`);
                                    return null;
                                }
                                throw new Error(`Server responded with ${response.status}`);
                            }
                            return response.json();
                        })
                        .then(data => {
                            console.log('[DEBUG] Data from server:', data);
                            if (data && data.relatedObjectIds) {
                                console.log('[DEBUG] Related IDs to highlight:', data.relatedObjectIds);
                                
                                const modelToTraverse = scene.getObjectByName('loaded_model');
                                if (modelToTraverse) {
                                    modelToTraverse.traverse(child => {
                                        // Compare child.id with the string IDs from the server
                                        if (child.isMesh && data.relatedObjectIds.includes(String(child.id))) {
                                            console.log(`[DEBUG] Highlighting matched object with ID: "${child.id}"`);
                                            highlightedObjects.push(child);
                                            originalMaterials.set(child, child.material);
                                            child.material = highlightMaterial;
                                        }
                                    });
                                }
                                if (highlightedObjects.length === 0) {
                                    console.warn('[DEBUG] No matching objects found in the scene to highlight.');
                                }
                            }
                            updateUI(data);
                        })
                        .catch(error => {
                            console.error('Error fetching facility data:', error);
                            updateUI(null); // Clear UI on error
                        });
                } else {
                    console.log('[DEBUG] Clicked object has no ID.');
                }
            }
        }
    });

    const keySet = new Set();
    const cameraMoveSpeed = 5;
    window.addEventListener('keydown', (e) => keySet.add(e.key.toLowerCase()));
    window.addEventListener('keyup', (e) => keySet.delete(e.key.toLowerCase()));

    // 6. 애니메이션 루프
    function animate() {
        requestAnimationFrame(animate);
        const cameraDirection = new THREE.Vector3();
        camera.getWorldDirection(cameraDirection);
        const right = new THREE.Vector3().crossVectors(cameraDirection, camera.up).normalize();
        const moveDirection = new THREE.Vector3();
        if (keySet.has('w')) moveDirection.add(cameraDirection);
        if (keySet.has('s')) moveDirection.sub(cameraDirection);
        if (keySet.has('a')) moveDirection.sub(right);
        if (keySet.has('d')) moveDirection.add(right);
        if (moveDirection.lengthSq() > 0) {
            moveDirection.normalize().multiplyScalar(cameraMoveSpeed);
            camera.position.add(moveDirection);
            controls.target.add(moveDirection);
        }
        controls.update();
        renderer.render(scene, camera);
    }

    animate();

    // 7. UI 상호작용 로직
    
    // 사이드바 아코디언
    const accordions = document.getElementsByClassName("accordion-header");
    for (let i = 0; i < accordions.length; i++) {
        accordions[i].addEventListener("click", function() {
            this.classList.toggle("active");
            const content = this.nextElementSibling;
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    }

    // 유지관리 이력 탭 구조 동적 생성
    const maintenanceWrapper = document.querySelector('.maintenance-panels-wrapper');
    if (maintenanceWrapper) {
        maintenanceWrapper.innerHTML = `
            <div class="sub-tab-container">
                <button class="m-sub-tab-button active" data-target="daily-inspections-content">일상점검</button>
                <button class="m-sub-tab-button" data-target="regular-inspections-content">정기점검</button>
                <div class="add-panel-placeholder">+</div>
            </div>
            <div id="daily-inspections-content" class="m-sub-tab-content active">
                <div class="card-list"></div>
            </div>
            <div id="regular-inspections-content" class="m-sub-tab-content">
                <div class="card-list"></div>
            </div>
        `;
    }


    // 하단 패널 이벤트 위임
    const bottomPanel = document.getElementById('bottom-panel');
    if (bottomPanel) {
        bottomPanel.addEventListener('click', (event) => {
            const target = event.target;

            // 메인 탭 전환
            if (target.matches('.tab-button')) {
                bottomPanel.querySelector('.tab-button.active')?.classList.remove('active');
                target.classList.add('active');
                
                bottomPanel.querySelector('.main-tab-content.active')?.classList.remove('active');
                const targetContent = document.getElementById(target.dataset.target);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            }
            // 하위 아코디언 토글
            else if (target.matches('.sub-accordion-header')) {
                target.classList.toggle('active');
                const content = target.nextElementSibling;
                if (content.style.maxHeight) {
                    content.style.maxHeight = null;
                } else {
                    content.style.maxHeight = content.scrollHeight + "px";
                }
            }
            // 유지관리 이력 패널 추가 버튼 클릭 -> 모달 열기
            else if (target.matches('.add-panel-placeholder')) {
                openModal();
            }
            // 유지관리 이력 패널 삭제 (팝업 내부에서)
            else if (target.matches('.remove-panel-btn')) {
                // TBD: 삭제 로직 구현 필요 (서버 요청 등)
                target.closest('.maintenance-panel').remove();
            }
            // 시설정보 하위 탭 전환
            else if (target.matches('.sub-tab-button')) {
                const parentContainer = target.closest('#facility-info-content');
                if (parentContainer) {
                    parentContainer.querySelector('.sub-tab-button.active')?.classList.remove('active');
                    target.classList.add('active');

                    parentContainer.querySelector('.sub-tab-content.active')?.classList.remove('active');
                    const targetContent = parentContainer.querySelector(`#${target.dataset.target}`);
                    if (targetContent) {
                        targetContent.classList.add('active');
                    }
                }
            }
            // 유지관리 하위 탭 전환
            else if (target.matches('.m-sub-tab-button')) {
                const parentContainer = target.closest('.maintenance-panels-wrapper');
                if (parentContainer) {
                    parentContainer.querySelector('.m-sub-tab-button.active')?.classList.remove('active');
                    target.classList.add('active');

                    parentContainer.querySelector('.m-sub-tab-content.active')?.classList.remove('active');
                    const targetContent = parentContainer.querySelector(`#${target.dataset.target}`);
                    if (targetContent) {
                        targetContent.classList.add('active');
                    }
                }
            }
            // 점검 카드 클릭 -> 상세 정보 팝업 열기
            else if (target.closest('.inspection-card')) {
                const card = target.closest('.inspection-card');
                const inspectionData = JSON.parse(card.dataset.inspection);
                const type = card.dataset.type;
                
                let detailHtml = '';
                if (type === 'daily') {
                    detailHtml = createDailyInspectionPanel(inspectionData);
                } else if (type === 'regular') {
                    detailHtml = createRegularInspectionPanel(inspectionData);
                }

                const modal = document.getElementById('detail-popup-modal');
                const modalContent = modal.querySelector('.modal-content-area');
                modalContent.innerHTML = detailHtml;
                modal.style.display = 'flex';
            }
        });
    }

    // --- 모달 관련 로직 ---
    const modal = document.getElementById('add-inspection-modal');
    const closeModalBtn = modal.querySelector('.close-modal-btn');
    const cancelBtn = document.getElementById('cancel-inspection-btn');
    const confirmBtn = document.getElementById('confirm-inspection-btn');

    function openModal() {
        modal.style.display = 'flex';
        // FCLTS_INTG_ID 값을 가져와서 폼에 설정
        const facilityId = document.getElementById('info-intg-id1').textContent;
        const dailyForm = document.getElementById('daily-inspection-form');
        const regularForm = document.getElementById('regular-inspection-form');
        
        let idFieldDaily = dailyForm.querySelector('[data-key="fclts_intg_id"]');
        if (!idFieldDaily) {
            idFieldDaily = document.createElement('input');
            idFieldDaily.type = 'hidden';
            idFieldDaily.dataset.key = 'fclts_intg_id';
            dailyForm.prepend(idFieldDaily);
        }
        idFieldDaily.value = facilityId;

        let idFieldRegular = regularForm.querySelector('[data-key="fclts_intg_id"]');
        if (!idFieldRegular) {
            idFieldRegular = document.createElement('input');
            idFieldRegular.type = 'hidden';
            idFieldRegular.dataset.key = 'fclts_intg_id';
            regularForm.prepend(idFieldRegular);
        }
        idFieldRegular.value = facilityId;
    }

    function closeModal() {
        modal.style.display = 'none';
        // 폼 초기화
        modal.querySelectorAll('form').forEach(form => form.reset());
    }

    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    // 모달 외부 클릭 시 닫기
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    // 모달 탭 전환
    const modalTabContainer = modal.querySelector('.modal-tab-container');
    modalTabContainer.addEventListener('click', (event) => {
        const target = event.target;
        if (target.matches('.modal-tab-button')) {
            modalTabContainer.querySelector('.modal-tab-button.active').classList.remove('active');
            target.classList.add('active');

            modal.querySelector('.modal-tab-content.active').classList.remove('active');
            const targetContent = document.getElementById(target.dataset.target);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        }
    });

    // 모달 확인 버튼 클릭
    confirmBtn.addEventListener('click', () => {
        const activeForm = modal.querySelector('.modal-tab-content.active');
        const formData = {};
        
        activeForm.querySelectorAll('[data-key]').forEach(input => {
            if (input.type === 'radio') {
                if (input.checked) {
                    formData[input.name] = input.value;
                }
            } else {
                formData[input.dataset.key] = input.value;
            }
        });

        let newCardHTML = '';
        let list;

        if (activeForm.id === 'daily-inspection-form') {
            newCardHTML = createDailyInspectionCard(formData);
            list = document.querySelector('#daily-inspections-content .card-list');
        } else {
            newCardHTML = createRegularInspectionCard(formData);
            list = document.querySelector('#regular-inspections-content .card-list');
        }

        if(list) list.insertAdjacentHTML('beforeend', newCardHTML);
        closeModal();
    });

    // --- 상세 정보 팝업 모달 생성 및 이벤트 핸들러 ---
    function createDetailModal() {
        if (document.getElementById('detail-popup-modal')) return;

        const modalHTML = `
            <div id="detail-popup-modal" class="modal-overlay" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); z-index: 1000; justify-content: center; align-items: center;">
                <div class="modal-container" style="background: #fff; padding: 20px; border-radius: 8px; width: 90%; max-width: 600px; max-height: 80vh; overflow-y: auto;">
                    <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #ccc; padding-bottom: 10px; margin-bottom: 10px;">
                        <h2 style="margin: 0;">상세 정보</h2>
                        <button class="close-modal-btn" style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
                    </div>
                    <div class="modal-content-area">
                        <!-- Dynamic content goes here -->
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        const detailModal = document.getElementById('detail-popup-modal');
        detailModal.addEventListener('click', (event) => {
            const target = event.target;
            // 모달 닫기
            if (target === detailModal || target.classList.contains('close-modal-btn')) {
                detailModal.style.display = 'none';
            }
            // 팝업 내 아코디언 토글
            else if (target.matches('.sub-accordion-header')) {
                target.classList.toggle('active');
                const content = target.nextElementSibling;
                if (content.style.maxHeight) {
                    content.style.maxHeight = null;
                } else {
                    content.style.maxHeight = content.scrollHeight + "px";
                }
            }
        });
    }
    createDetailModal();


    // 창 크기 조절 핸들러
    window.addEventListener('resize', () => {
        camera.aspect = viewerContainer.clientWidth / viewerContainer.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(viewerContainer.clientWidth, viewerContainer.clientHeight);
    });
});
