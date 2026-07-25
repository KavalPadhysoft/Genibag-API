CREATE OR ALTER PROCEDURE dbo.sp_Users_Get
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'UserName',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N'',
    @user_id BIGINT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @user_id IS NOT NULL
    BEGIN
        SELECT
            U.Id,
            U.UserName,
            U.Email,
            U.MobileNumber,
            U.RoleId,
            R.Name AS Rolename,
            U.IsActive,
            U.IsDeleted,
            U.CreatedBy,
            U.CreatedDate,
            U.LastModifiedBy,
            U.LastModifiedDate
        FROM dbo.Users U
        LEFT JOIN dbo.Roles R ON R.Id = U.RoleId
        WHERE U.Id = @user_id
          AND ISNULL(U.IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN @Start < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN @Length <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(@SortColumnDir) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'UserName', N'Email', N'MobileNumber', N'Rolename', N'IsActive', N'CreatedDate') THEN @SortColumn
        ELSE N'UserName'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH UserRows AS
    (
        SELECT
            U.Id,
            U.UserName,
            U.Email,
            U.MobileNumber,
            U.RoleId,
            R.Name AS Rolename,
            U.IsActive,
            U.IsDeleted,
            U.CreatedBy,
            U.CreatedDate,
            U.LastModifiedBy,
            U.LastModifiedDate
        FROM dbo.Users U
        LEFT JOIN dbo.Roles R ON R.Id = U.RoleId
        WHERE ISNULL(U.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM UserRows
        WHERE
            @SearchValue = N''
            OR UserName LIKE N'%' + @SearchValue + N'%'
            OR Email LIKE N'%' + @SearchValue + N'%'
            OR MobileNumber LIKE N'%' + @SearchValue + N'%'
            OR Rolename LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM UserRows;

    ;WITH UserRows AS
    (
        SELECT
            U.Id,
            U.UserName,
            U.Email,
            U.MobileNumber,
            U.RoleId,
            R.Name AS Rolename,
            U.IsActive,
            U.IsDeleted,
            U.CreatedBy,
            U.CreatedDate,
            U.LastModifiedBy,
            U.LastModifiedDate
        FROM dbo.Users U
        LEFT JOIN dbo.Roles R ON R.Id = U.RoleId
        WHERE ISNULL(U.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM UserRows
        WHERE
            @SearchValue = N''
            OR UserName LIKE N'%' + @SearchValue + N'%'
            OR Email LIKE N'%' + @SearchValue + N'%'
            OR MobileNumber LIKE N'%' + @SearchValue + N'%'
            OR Rolename LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH UserRows AS
    (
        SELECT
            U.Id,
            U.UserName,
            U.Email,
            U.MobileNumber,
            U.RoleId,
            R.Name AS Rolename,
            U.IsActive,
            U.IsDeleted,
            U.CreatedBy,
            U.CreatedDate,
            U.LastModifiedBy,
            U.LastModifiedDate
        FROM dbo.Users U
        LEFT JOIN dbo.Roles R ON R.Id = U.RoleId
        WHERE ISNULL(U.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM UserRows
        WHERE
            @SearchValue = N''
            OR UserName LIKE N'%' + @SearchValue + N'%'
            OR Email LIKE N'%' + @SearchValue + N'%'
            OR MobileNumber LIKE N'%' + @SearchValue + N'%'
            OR Rolename LIKE N'%' + @SearchValue + N'%'
    )
    SELECT *
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'UserName' AND @SortColumnDir = N'ASC' THEN UserName END ASC,
        CASE WHEN @SortColumn = N'UserName' AND @SortColumnDir = N'DESC' THEN UserName END DESC,
        CASE WHEN @SortColumn = N'Email' AND @SortColumnDir = N'ASC' THEN Email END ASC,
        CASE WHEN @SortColumn = N'Email' AND @SortColumnDir = N'DESC' THEN Email END DESC,
        CASE WHEN @SortColumn = N'MobileNumber' AND @SortColumnDir = N'ASC' THEN MobileNumber END ASC,
        CASE WHEN @SortColumn = N'MobileNumber' AND @SortColumnDir = N'DESC' THEN MobileNumber END DESC,
        CASE WHEN @SortColumn = N'Rolename' AND @SortColumnDir = N'ASC' THEN Rolename END ASC,
        CASE WHEN @SortColumn = N'Rolename' AND @SortColumnDir = N'DESC' THEN Rolename END DESC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
        CASE WHEN @SortColumn = N'CreatedDate' AND @SortColumnDir = N'ASC' THEN CreatedDate END ASC,
        CASE WHEN @SortColumn = N'CreatedDate' AND @SortColumnDir = N'DESC' THEN CreatedDate END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;
