const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 3000;
const JWT_SECRET = "your-secret-key-change-this-in-production";

// 미들웨어
app.use(cors());
app.use(express.json());

// 인메모리 데이터베이스
let users = [];
let posts = [];
let userIdCounter = 1;
let postIdCounter = 1;

// JWT 인증 미들웨어
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "인증 토큰이 필요합니다." });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "유효하지 않은 토큰입니다." });
    }
    req.user = user;
    next();
  });
}

// ============================================
// 인증 API
// ============================================

// 회원가입
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "모든 필드를 입력해주세요." });
    }

    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: "이미 존재하는 이메일입니다." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: String(userIdCounter++),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    res.status(201).json({
      message: "회원가입이 완료되었습니다.",
      userId: newUser.id,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 로그인
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "이메일과 비밀번호를 입력해주세요." });
    }

    const user = users.find((u) => u.email === email);
    if (!user) {
      return res
        .status(401)
        .json({ message: "이메일 또는 비밀번호가 잘못되었습니다." });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res
        .status(401)
        .json({ message: "이메일 또는 비밀번호가 잘못되었습니다." });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      message: "로그인 성공",
      token,
      userId: user.id,
      username: user.username,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// ============================================
// 게시글 API (모두 JWT 인증 필요)
// ============================================

// 모든 게시글 조회
app.get("/api/posts", authenticateToken, (req, res) => {
  try {
    const sortedPosts = [...posts].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const postsWithAuthor = sortedPosts.map((post) => {
      const author = users.find((u) => u.id === post.userId);
      return {
        ...post,
        author: author ? author.username : "Unknown",
      };
    });

    res.json(postsWithAuthor);
  } catch (error) {
    console.error("Get posts error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 특정 게시글 조회
app.get("/api/posts/:id", authenticateToken, (req, res) => {
  try {
    const post = posts.find((p) => p.id === req.params.id);

    if (!post) {
      return res.status(404).json({ message: "게시글을 찾을 수 없습니다." });
    }

    const author = users.find((u) => u.id === post.userId);
    const postWithAuthor = {
      ...post,
      author: author ? author.username : "Unknown",
    };

    res.json(postWithAuthor);
  } catch (error) {
    console.error("Get post error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 특정 사용자의 게시글 조회
app.get("/api/posts/user/:userId", authenticateToken, (req, res) => {
  try {
    const userPosts = posts.filter((p) => p.userId === req.params.userId);

    const sortedPosts = [...userPosts].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const postsWithAuthor = sortedPosts.map((post) => {
      const author = users.find((u) => u.id === post.userId);
      return {
        ...post,
        author: author ? author.username : "Unknown",
      };
    });

    res.json(postsWithAuthor);
  } catch (error) {
    console.error("Get user posts error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 게시글 작성
app.post("/api/posts", authenticateToken, (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "제목과 내용을 입력해주세요." });
    }

    const newPost = {
      id: String(postIdCounter++),
      title,
      content,
      userId: req.user.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    posts.push(newPost);

    res.status(201).json(newPost);
  } catch (error) {
    console.error("Create post error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 게시글 수정
app.put("/api/posts/:id", authenticateToken, (req, res) => {
  try {
    const { title, content } = req.body;
    const postIndex = posts.findIndex((p) => p.id === req.params.id);

    if (postIndex === -1) {
      return res.status(404).json({ message: "게시글을 찾을 수 없습니다." });
    }

    if (posts[postIndex].userId !== req.user.userId) {
      return res.status(403).json({ message: "수정 권한이 없습니다." });
    }

    if (!title || !content) {
      return res.status(400).json({ message: "제목과 내용을 입력해주세요." });
    }

    posts[postIndex] = {
      ...posts[postIndex],
      title,
      content,
      updatedAt: new Date().toISOString(),
    };

    res.json(posts[postIndex]);
  } catch (error) {
    console.error("Update post error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 게시글 삭제
app.delete("/api/posts/:id", authenticateToken, (req, res) => {
  try {
    const postIndex = posts.findIndex((p) => p.id === req.params.id);

    if (postIndex === -1) {
      return res.status(404).json({ message: "게시글을 찾을 수 없습니다." });
    }

    if (posts[postIndex].userId !== req.user.userId) {
      return res.status(403).json({ message: "삭제 권한이 없습니다." });
    }

    posts.splice(postIndex, 1);

    res.json({ message: "게시글이 삭제되었습니다." });
  } catch (error) {
    console.error("Delete post error:", error);
    res.status(500).json({ message: "서버 오류가 발생했습니다." });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`🚀 서버가 http://localhost:${PORT} 에서 실행중입니다.`);
  console.log(`📝 API 엔드포인트: http://localhost:${PORT}/api`);
});

// 초기 테스트 데이터
async function createTestData() {
  const testPassword = await bcrypt.hash("test1234", 10);
  users.push({
    id: String(userIdCounter++),
    username: "testuser",
    email: "test@example.com",
    password: testPassword,
    createdAt: new Date().toISOString(),
  });

  posts.push({
    id: String(postIdCounter++),
    title: "첫 번째 게시글입니다",
    content: "안녕하세요! 이것은 테스트 게시글입니다.",
    userId: "1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log("✅ 테스트 데이터가 생성되었습니다.");
  console.log("📧 테스트 계정: test@example.com / test1234");
}

createTestData();
