CREATE OR ALTER PROCEDURE [dbo].[SP_KeySkills_SubKeySkills_Get]
    @Id BIGINT = 0,
    @Parent_Id BIGINT = 0,
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'Skill',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) > 0
    BEGIN
        SELECT
            Id,
            ISNULL(Parent_Id, 0) AS Parent_Id,
            ISNULL(Skill, '') AS Skill,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted
        FROM dbo.KeySkills
        WHERE Id = @Id
          AND ISNULL(IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN ISNULL(@Start, 0) < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN ISNULL(@Length, 0) <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(ISNULL(@SortColumnDir, N'ASC')) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'Skill', N'IsActive', N'CreatedDate') THEN @SortColumn
        ELSE N'Skill'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH BaseRows AS
    (
        SELECT
            Id,
            ISNULL(Parent_Id, 0) AS Parent_Id,
            ISNULL(Skill, '') AS Skill,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted,
            CreatedDate
        FROM dbo.KeySkills
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ISNULL(Parent_Id, 0) = ISNULL(@Parent_Id, 0)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM BaseRows
        WHERE @SearchValue = N''
           OR Skill LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM BaseRows;

    ;WITH BaseRows AS
    (
        SELECT
            Id,
            ISNULL(Parent_Id, 0) AS Parent_Id,
            ISNULL(Skill, '') AS Skill,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted,
            CreatedDate
        FROM dbo.KeySkills
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ISNULL(Parent_Id, 0) = ISNULL(@Parent_Id, 0)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM BaseRows
        WHERE @SearchValue = N''
           OR Skill LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH BaseRows AS
    (
        SELECT
            Id,
            ISNULL(Parent_Id, 0) AS Parent_Id,
            ISNULL(Skill, '') AS Skill,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted,
            CreatedDate
        FROM dbo.KeySkills
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ISNULL(Parent_Id, 0) = ISNULL(@Parent_Id, 0)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM BaseRows
        WHERE @SearchValue = N''
           OR Skill LIKE N'%' + @SearchValue + N'%'
    )
    SELECT
        Id,
        Parent_Id,
        Skill,
        IsActive,
        IsDeleted
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'Skill' AND @SortColumnDir = N'ASC' THEN Skill END ASC,
        CASE WHEN @SortColumn = N'Skill' AND @SortColumnDir = N'DESC' THEN Skill END DESC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
        CASE WHEN @SortColumn = N'CreatedDate' AND @SortColumnDir = N'ASC' THEN CreatedDate END ASC,
        CASE WHEN @SortColumn = N'CreatedDate' AND @SortColumnDir = N'DESC' THEN CreatedDate END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;
