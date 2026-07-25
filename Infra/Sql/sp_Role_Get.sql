CREATE OR ALTER PROCEDURE dbo.sp_Role_Get
    @role_id BIGINT = 0,
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'Name',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@role_id, 0) > 0
    BEGIN
        SELECT
            R.Id,
            R.Name,
            R.IsActive,
            R.IsAdmin,
            (SELECT STRING_AGG(CONVERT(NVARCHAR(30), RM.MenuId), ',') FROM dbo.RoleMenuAccess RM WHERE RM.RoleId = R.Id) AS SelectedMenuIds,
            (
                SELECT STRING_AGG(M.Name, ', ')
                FROM dbo.RoleMenuAccess RM
                INNER JOIN dbo.Menu M ON RM.MenuId = M.Id
                WHERE RM.RoleId = R.Id
            ) AS SelectedMenu
        FROM dbo.Roles R
        WHERE R.Id = @role_id
          AND ISNULL(R.IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN @Start < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN @Length <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(@SortColumnDir) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'Name', N'IsAdmin', N'IsActive', N'CreatedDate') THEN @SortColumn
        ELSE N'Name'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH RoleRows AS
    (
        SELECT
            R.Id,
            R.Name,
            R.IsActive,
            R.IsAdmin,
            (SELECT STRING_AGG(CONVERT(NVARCHAR(30), RM.MenuId), ',') FROM dbo.RoleMenuAccess RM WHERE RM.RoleId = R.Id) AS SelectedMenuIds,
            (
                SELECT STRING_AGG(M.Name, ', ')
                FROM dbo.RoleMenuAccess RM
                INNER JOIN dbo.Menu M ON RM.MenuId = M.Id
                WHERE RM.RoleId = R.Id
            ) AS SelectedMenu
        FROM dbo.Roles R
        WHERE ISNULL(R.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM RoleRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM RoleRows;

    ;WITH RoleRows AS
    (
        SELECT
            R.Id,
            R.Name,
            R.IsActive,
            R.IsAdmin,
            (SELECT STRING_AGG(CONVERT(NVARCHAR(30), RM.MenuId), ',') FROM dbo.RoleMenuAccess RM WHERE RM.RoleId = R.Id) AS SelectedMenuIds,
            (
                SELECT STRING_AGG(M.Name, ', ')
                FROM dbo.RoleMenuAccess RM
                INNER JOIN dbo.Menu M ON RM.MenuId = M.Id
                WHERE RM.RoleId = R.Id
            ) AS SelectedMenu
        FROM dbo.Roles R
        WHERE ISNULL(R.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM RoleRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH RoleRows AS
    (
        SELECT
            R.Id,
            R.Name,
            R.IsActive,
            R.IsAdmin,
            (SELECT STRING_AGG(CONVERT(NVARCHAR(30), RM.MenuId), ',') FROM dbo.RoleMenuAccess RM WHERE RM.RoleId = R.Id) AS SelectedMenuIds,
            (
                SELECT STRING_AGG(M.Name, ', ')
                FROM dbo.RoleMenuAccess RM
                INNER JOIN dbo.Menu M ON RM.MenuId = M.Id
                WHERE RM.RoleId = R.Id
            ) AS SelectedMenu
        FROM dbo.Roles R
        WHERE ISNULL(R.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM RoleRows
        WHERE @SearchValue = N''
           OR Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT *
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'Name' AND @SortColumnDir = N'ASC' THEN Name END ASC,
        CASE WHEN @SortColumn = N'Name' AND @SortColumnDir = N'DESC' THEN Name END DESC,
        CASE WHEN @SortColumn = N'IsAdmin' AND @SortColumnDir = N'ASC' THEN IsAdmin END ASC,
        CASE WHEN @SortColumn = N'IsAdmin' AND @SortColumnDir = N'DESC' THEN IsAdmin END DESC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;
