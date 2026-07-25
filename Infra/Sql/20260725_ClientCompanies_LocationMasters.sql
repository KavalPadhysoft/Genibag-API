IF OBJECT_ID('tempdb..#CountryMasterData') IS NOT NULL DROP TABLE #CountryMasterData;
IF OBJECT_ID('tempdb..#StateMasterData') IS NOT NULL DROP TABLE #StateMasterData;
IF OBJECT_ID('tempdb..#CityMasterData') IS NOT NULL DROP TABLE #CityMasterData;

CREATE TABLE #CountryMasterData
(
    Id BIGINT NOT NULL,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL,
    IsDeleted BIT NOT NULL,
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL,
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

CREATE TABLE #StateMasterData
(
    Id BIGINT NOT NULL,
    Country_Id BIGINT NOT NULL,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL,
    IsDeleted BIT NOT NULL,
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL,
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

CREATE TABLE #CityMasterData
(
    Id BIGINT NOT NULL,
    Country_Id BIGINT NOT NULL,
    State_Id BIGINT NOT NULL,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL,
    IsDeleted BIT NOT NULL,
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL,
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

IF OBJECT_ID('dbo.CountryMaster', 'U') IS NOT NULL
BEGIN
    INSERT INTO #CountryMasterData
    (
        Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id,
        Name,
        ISNULL(IsActive, 1),
        ISNULL(IsDeleted, 0),
        CreatedBy,
        CreatedDate,
        LastModifiedBy,
        LastModifiedDate
    FROM dbo.CountryMaster;
END;

IF OBJECT_ID('dbo.StateMaster', 'U') IS NOT NULL
BEGIN
    INSERT INTO #StateMasterData
    (
        Id, Country_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id,
        Country_Id,
        Name,
        ISNULL(IsActive, 1),
        ISNULL(IsDeleted, 0),
        CreatedBy,
        CreatedDate,
        LastModifiedBy,
        LastModifiedDate
    FROM dbo.StateMaster;
END;

IF OBJECT_ID('dbo.CityMaster', 'U') IS NOT NULL
BEGIN
    INSERT INTO #CityMasterData
    (
        Id, Country_Id, State_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id,
        Country_Id,
        State_Id,
        Name,
        ISNULL(IsActive, 1),
        ISNULL(IsDeleted, 0),
        CreatedBy,
        CreatedDate,
        LastModifiedBy,
        LastModifiedDate
    FROM dbo.CityMaster;
END;

DROP TABLE IF EXISTS dbo.CityMaster;
DROP TABLE IF EXISTS dbo.StateMaster;
DROP TABLE IF EXISTS dbo.CountryMaster;

CREATE TABLE dbo.CountryMaster
(
    Id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_CountryMaster PRIMARY KEY,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_CountryMaster_IsActive DEFAULT (1),
    IsDeleted BIT NOT NULL CONSTRAINT DF_CountryMaster_IsDeleted DEFAULT (0),
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL CONSTRAINT DF_CountryMaster_CreatedDate DEFAULT (GETDATE()),
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

CREATE TABLE dbo.StateMaster
(
    Id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StateMaster PRIMARY KEY,
    Country_Id BIGINT NOT NULL,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_StateMaster_IsActive DEFAULT (1),
    IsDeleted BIT NOT NULL CONSTRAINT DF_StateMaster_IsDeleted DEFAULT (0),
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL CONSTRAINT DF_StateMaster_CreatedDate DEFAULT (GETDATE()),
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

CREATE TABLE dbo.CityMaster
(
    Id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_CityMaster PRIMARY KEY,
    Country_Id BIGINT NOT NULL,
    State_Id BIGINT NOT NULL,
    Name VARCHAR(150) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_CityMaster_IsActive DEFAULT (1),
    IsDeleted BIT NOT NULL CONSTRAINT DF_CityMaster_IsDeleted DEFAULT (0),
    CreatedBy BIGINT NULL,
    CreatedDate DATETIME NULL CONSTRAINT DF_CityMaster_CreatedDate DEFAULT (GETDATE()),
    LastModifiedBy BIGINT NULL,
    LastModifiedDate DATETIME NULL
);

IF EXISTS (SELECT 1 FROM #CountryMasterData)
BEGIN
    SET IDENTITY_INSERT dbo.CountryMaster ON;

    INSERT INTO dbo.CountryMaster
    (
        Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    FROM #CountryMasterData;

    SET IDENTITY_INSERT dbo.CountryMaster OFF;
END;

IF EXISTS (SELECT 1 FROM #StateMasterData)
BEGIN
    SET IDENTITY_INSERT dbo.StateMaster ON;

    INSERT INTO dbo.StateMaster
    (
        Id, Country_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id, Country_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    FROM #StateMasterData;

    SET IDENTITY_INSERT dbo.StateMaster OFF;
END;

IF EXISTS (SELECT 1 FROM #CityMasterData)
BEGIN
    SET IDENTITY_INSERT dbo.CityMaster ON;

    INSERT INTO dbo.CityMaster
    (
        Id, Country_Id, State_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    )
    SELECT
        Id, Country_Id, State_Id, Name, IsActive, IsDeleted, CreatedBy, CreatedDate,
        LastModifiedBy, LastModifiedDate
    FROM #CityMasterData;

    SET IDENTITY_INSERT dbo.CityMaster OFF;
END;
