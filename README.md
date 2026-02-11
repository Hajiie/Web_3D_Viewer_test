# 3D 뷰어 프로젝트 (Three.js)

이 프로젝트는 Three.js를 사용하여 웹에서 3D 모델 파일을 볼 수 있는 3D 뷰어입니다.

## 주요 기능

- 3D 모델 파일(.fbx 등)을 웹 브라우저에서 렌더링합니다.
- 마우스를 사용하여 모델을 회전, 확대/축소 및 이동할 수 있습니다.
- Express.js와 PostgreSQL을 사용한 백엔드 서버를 통해 모델 데이터를 관리합니다.

## 기술 스택

- **프론트엔드:**
  - [Three.js](https://threejs.org/)
  - [Vite](https://vitejs.dev/)
- **백엔드:**
  - [Node.js](https://nodejs.org/)
  - [Express.js](https://expressjs.com/)
  - ~~[PostgreSQL](https://www.postgresql.org/)~~
  - [SQLite](https://sqlite.org/)
- **언어:** JavaScript, HTML, CSS

## 사전 요구 사항

- [Node.js](https://nodejs.org/) (v18.x 이상 권장)
- [npm](https://www.npmjs.com/) 또는 [yarn](https://yarnpkg.com/)
- ~~[PostgreSQL](https://www.postgresql.org/) 데이터베이스~~
- [SQLite](https://sqlite.org/) 데이터베이스는 따로 준비할 필요 없음

## 설치

1.  **저장소 복제**

    ```bash
    git clone <repository-url>
    cd 202511p
    ```

2.  **종속성 설치**

    npm 또는 yarn을 사용하여 프로젝트에 필요한 라이브러리를 설치합니다.

    ```bash
    # npm 사용 시
    npm install

    # yarn 사용 시
    yarn install
    ```

## 프로젝트 실행

### 1. 데이터베이스 및 백엔드 서버 설정

~~1.  **PostgreSQL 데이터베이스를 설정하고 실행합니다.**~~
~~2.  프로젝트에 필요한 테이블을 생성합니다. (`스키마.txt` 또는 관련 마이그레이션 파일 참조)~~
~~3.  `server.js` 파일에 있는 데이터베이스 연결 정보를 자신의 PostgreSQL 환경에 맞게 수정합니다.~~

[//]: # (    ```javascript)

[//]: # (    // server.js 예시)

[//]: # (    const pool = new Pool&#40;{)

[//]: # (      user: 'your_username',)

[//]: # (      host: 'localhost',)

[//]: # (      database: 'your_database',)

[//]: # (      password: 'your_password',)

[//]: # (      port: 5432,)

[//]: # (    }&#41;;)

[//]: # (    ```)

1.  **SQLite 로 마이그레이션 하였기 때문에 별도의 설정은 필요없음.**

2.  **백엔드 서버를 시작합니다.**

    ```bash
    node server.js
    ```

    서버가 성공적으로 실행되면 `Server is running on port 3000.`과 같은 메시지가 콘솔에 출력됩니다.

### 2. 프론트엔드 개발 서버 실행

Vite 개발 서버를 시작하여 프론트엔드 애플리케이션을 실행합니다.

```bash
npm run dev
```

이 명령어는 개발 서버를 시작하며, 보통 `http://localhost:5173` 주소로 접속할 수 있습니다. `--host` 플래그가 설정되어 있어 로컬 네트워크의 다른 기기에서도 접속이 가능합니다.

## NPM 스크립트

-   `npm run dev`: Vite 개발 서버를 실행합니다.
-   `npm run build`: 프로덕션용으로 프론트엔드 코드를 빌드하여 `dist` 폴더에 결과물을 생성합니다.
-   `npm run serve`: 빌드된 결과물을 미리 보기 위한 로컬 서버를 실행합니다.

## 라이선스

이 프로젝트는 ISC 라이선스를 따릅니다.
