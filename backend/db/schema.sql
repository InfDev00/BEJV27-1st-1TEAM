DROP DATABASE IF EXISTS buGym;

CREATE DATABASE IF NOT EXISTS buGym
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE buGym;

CREATE TABLE User (
  id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(30) NOT NULL,
  role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
  exp INT NOT NULL DEFAULT 0,
  money INT NOT NULL DEFAULT 0,
  state ENUM('ACTIVE', 'WITHDRAWN', 'BLOCKED') NOT NULL DEFAULT 'ACTIVE',

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT pk_user PRIMARY KEY (id),
  CONSTRAINT uq_user_email UNIQUE (email),
  CONSTRAINT uq_user_nickname UNIQUE (nickname),
  CONSTRAINT chk_user_nickname_length CHECK (CHAR_LENGTH(TRIM(nickname)) >= 2),
  CONSTRAINT chk_user_exp_nonnegative CHECK (exp >= 0),
  CONSTRAINT chk_user_money_nonnegative CHECK (money >= 0)
);

-- Question 이 Tag · Machine 을 참조하므로 두 테이블을 먼저 생성합니다.
CREATE TABLE Tag (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(30) NOT NULL,

  CONSTRAINT pk_tag PRIMARY KEY (id),
  CONSTRAINT uq_tag_name UNIQUE (name),
  CONSTRAINT chk_tag_name_length CHECK (CHAR_LENGTH(TRIM(name)) > 0)
);

CREATE TABLE Machine (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(30) NOT NULL,
  content TEXT NOT NULL,
  imgUrl VARCHAR(2048) NULL,

  CONSTRAINT pk_machine PRIMARY KEY (id),
  CONSTRAINT uq_machine_name UNIQUE (name),
  CONSTRAINT chk_machine_name_length CHECK (CHAR_LENGTH(TRIM(name)) >= 2)
);

-- 질문 1개는 운동부위 태그 1개(tagId)와 운동기구 1개(machineId)에만 연결됩니다.
-- (기존 TagQuestion 다대다 연결 테이블은 사용하지 않아 제거)
CREATE TABLE Question (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  viewCount INT NOT NULL DEFAULT 0,
  isMVP TINYINT(1) NOT NULL DEFAULT 0,
  isBlocked TINYINT(1) NOT NULL DEFAULT 0,
  imgUrl VARCHAR(2048) NULL,
  tagId INT NULL,
  machineId INT NULL,

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT pk_question PRIMARY KEY (id),
  CONSTRAINT chk_question_title_length CHECK (CHAR_LENGTH(TRIM(title)) >= 2),
  CONSTRAINT chk_question_content_length CHECK (CHAR_LENGTH(TRIM(content)) > 0),
  CONSTRAINT chk_question_viewCount_nonnegative CHECK (viewCount >= 0),
  CONSTRAINT chk_question_isMVP CHECK (isMVP IN (0, 1)),
  CONSTRAINT chk_question_isBlocked CHECK (isBlocked IN (0, 1)),
  CONSTRAINT fk_question_user
	  FOREIGN KEY (userId) REFERENCES User (id)
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT,
  -- 태그 · 운동기구가 삭제되면 질문은 남기고 연결만 해제
  CONSTRAINT fk_question_tag
	  FOREIGN KEY (tagId) REFERENCES Tag (id)
	  ON DELETE SET NULL
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_question_machine
	  FOREIGN KEY (machineId) REFERENCES Machine (id)
	  ON DELETE SET NULL
	  ON UPDATE RESTRICT
);

CREATE TABLE Answer (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  questionId INT NOT NULL,
  content TEXT NOT NULL,
  isAccepted TINYINT(1) NOT NULL DEFAULT 0,

  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT pk_answer PRIMARY KEY (id),
  CONSTRAINT chk_answer_isAccepted CHECK (isAccepted IN (0, 1)),
  CONSTRAINT fk_answer_user 
	  FOREIGN KEY (userId) REFERENCES User (id) 
	  ON DELETE CASCADE 
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_answer_question
	  FOREIGN KEY (questionId) REFERENCES Question (id)
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT
);

CREATE TABLE Item (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  content TEXT NULL,
  category ENUM('WALLPAPER', 'EGG', 'ADULT', 'FLOOR', 'MACHINE') NOT NULL,
  cost INT NOT NULL DEFAULT 0,
  imgUrl VARCHAR(2048) NULL,
  evolveItemId INT NULL DEFAULT NULL,

  CONSTRAINT pk_item PRIMARY KEY (id),
  CONSTRAINT uq_item_name UNIQUE (name),
  CONSTRAINT chk_item_cost_nonnegative CHECK (cost >= 0),
  CONSTRAINT evolveItemId
    FOREIGN KEY (evolveItemId) REFERENCES Item (id)
    ON DELETE SET NULL
    ON UPDATE RESTRICT
);

CREATE TABLE TagMachine (
  tagId INT NOT NULL,
  machineId INT NOT NULL,

  CONSTRAINT pk_TagMachine PRIMARY KEY (tagId, machineId),
  CONSTRAINT fk_TagMachine_Tag 
	  FOREIGN KEY (tagId) REFERENCES Tag (id) 
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_TagMachine_Machine 
	  FOREIGN KEY (machineId) REFERENCES Machine (id) 
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT
);

CREATE TABLE QuestionLike (
  userId INT NOT NULL,
  questionId INT NOT NULL,

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_QuestionLike PRIMARY KEY (userId, questionId),
  CONSTRAINT fk_QuestionLike_User 
	  FOREIGN KEY (userId) REFERENCES User (id) 
	  ON DELETE CASCADE 
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_QuestionLike_Question 
	  FOREIGN KEY (questionId) REFERENCES Question (id) 
	  ON DELETE CASCADE 
	  ON UPDATE RESTRICT
);

CREATE TABLE MVPHistory (
  id INT NOT NULL AUTO_INCREMENT,
  questionId INT NOT NULL,

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_mvpHistory PRIMARY KEY (id),
  CONSTRAINT fk_mvpHistory_question 
	  FOREIGN KEY (questionId) REFERENCES Question (id) 
	  ON DELETE CASCADE 
	  ON UPDATE RESTRICT
);

CREATE TABLE Report (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  targetType ENUM('QUESTION', 'ANSWER') NOT NULL,
  targetId INT NOT NULL,
  isSolved TINYINT(1) NOT NULL DEFAULT 0,

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_report PRIMARY KEY (id),
  CONSTRAINT chk_report_isSolved CHECK (isSolved IN (0, 1)),
  CONSTRAINT fk_report_user 
	  FOREIGN KEY (userId) REFERENCES User (id) 
	  ON DELETE CASCADE 
	  ON UPDATE RESTRICT
);

CREATE TABLE ItemUser (
  userId INT NOT NULL,
  itemId INT NOT NULL,
  isPlaced TINYINT(1) NOT NULL DEFAULT 0,
  eggExp INT NULL,
  isVisible TINYINT(1) NOT NULL DEFAULT 1,

  CONSTRAINT pk_itemUser PRIMARY KEY (userId, itemId),
  CONSTRAINT fk_itemUser_user 
	  FOREIGN KEY (userId) REFERENCES User (id) 
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_itemUser_item 
	  FOREIGN KEY (itemId) REFERENCES Item (id) 
	  ON DELETE CASCADE
	  ON UPDATE RESTRICT,
  CONSTRAINT chk_ItemUser_isPlaced CHECK (isPlaced IN (0, 1)),
  CONSTRAINT chk_ItemUser_isVisible CHECK (isVisible IN (0, 1)),
  CONSTRAINT chk_ItemUser_hidden_not_placed
    CHECK (isVisible = 1 OR isPlaced = 0)
);

CREATE TABLE PurchaseHistory (
  id INT NOT NULL AUTO_INCREMENT,
  userId INT NOT NULL,
  itemId INT NOT NULL,

  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_purchaseHistory PRIMARY KEY (id),
  CONSTRAINT fk_purchaseHistory_user 
	  FOREIGN KEY (userId) REFERENCES User (id)  
	  ON UPDATE RESTRICT,
  CONSTRAINT fk_purchaseHistory_item 
	  FOREIGN KEY (itemId) REFERENCES Item (id) 
	  ON UPDATE RESTRICT
);
