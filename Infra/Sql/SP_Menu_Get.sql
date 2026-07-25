CREATE OR ALTER PROCEDURE dbo.SP_Menu_Get
    @Id BIGINT = 0,
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'DisplayOrder',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) > 0
    BEGIN
        SELECT
            M.Id,
            M.ParentId,
            M.Area,
            M.Controller,
            M.Url,
            M.Name,
            P.Name AS Parent_Menu_Name,
            M.Icon,
            M.DisplayOrder,
            M.IsSuperAdmin,
            M.IsAdmin,
            M.IsActive,
            M.IsDeleted
        FROM dbo.Menu M
        LEFT JOIN dbo.Menu P ON P.Id = M.ParentId
        WHERE M.Id = @Id
          AND ISNULL(M.IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN @Start < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN @Length <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(@SortColumnDir) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'Name', N'DisplayOrder', N'IsActive') THEN @SortColumn
        ELSE N'DisplayOrder'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH MenuRows AS
    (
        SELECT
            M.Id,
            M.ParentId,
            M.Area,
            M.Controller,
            M.Url,
            M.Name,
            P.Name AS Parent_Menu_Name,
            M.Icon,
            M.DisplayOrder,
            M.IsSuperAdmin,
            M.IsAdmin,
            M.IsActive,
            M.IsDeleted
        FROM dbo.Menu M
        LEFT JOIN dbo.Menu P ON P.Id = M.ParentId
        WHERE ISNULL(M.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM MenuRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
           OR Parent_Menu_Name LIKE N'%' + @SearchValue + N'%'
           OR Url LIKE N'%' + @SearchValue + N'%'
           OR Icon LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM MenuRows;

    ;WITH MenuRows AS
    (
        SELECT
            M.Id,
            M.ParentId,
            M.Area,
            M.Controller,
            M.Url,
            M.Name,
            P.Name AS Parent_Menu_Name,
            M.Icon,
            M.DisplayOrder,
            M.IsSuperAdmin,
            M.IsAdmin,
            M.IsActive,
            M.IsDeleted
        FROM dbo.Menu M
        LEFT JOIN dbo.Menu P ON P.Id = M.ParentId
        WHERE ISNULL(M.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM MenuRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
           OR Parent_Menu_Name LIKE N'%' + @SearchValue + N'%'
           OR Url LIKE N'%' + @SearchValue + N'%'
           OR Icon LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH MenuRows AS
    (
        SELECT
            M.Id,
            M.ParentId,
            M.Area,
            M.Controller,
            M.Url,
            M.Name,
            P.Name AS Parent_Menu_Name,
            M.Icon,
            M.DisplayOrder,
            M.IsSuperAdmin,
            M.IsAdmin,
            M.IsActive,
            M.IsDeleted
        FROM dbo.Menu M
        LEFT JOIN dbo.Menu P ON P.Id = M.ParentId
        WHERE ISNULL(M.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM MenuRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
           OR Parent_Menu_Name LIKE N'%' + @SearchValue + N'%'
           OR Url LIKE N'%' + @SearchValue + N'%'
           OR Icon LIKE N'%' + @SearchValue + N'%'
    )
    SELECT *
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'ASC' THEN DisplayOrder END ASC,
        CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'DESC' THEN DisplayOrder END DESC,
        CASE WHEN @SortColumn = N'Name' AND @SortColumnDir = N'ASC' THEN Name END ASC,
        CASE WHEN @SortColumn = N'Name' AND @SortColumnDir = N'DESC' THEN Name END DESC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;
