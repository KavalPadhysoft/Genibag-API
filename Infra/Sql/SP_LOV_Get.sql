USE [padhyaso_genibag_latest]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

ALTER PROCEDURE [dbo].[SP_LOV_Get]
    @Lov_Column VARCHAR(30) = '',
    @Lov_Code VARCHAR(50) = '',
    @Flag VARCHAR(30) = '',
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'DisplayOrder',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    SET @Lov_Column = LTRIM(RTRIM(ISNULL(@Lov_Column, '')));
    SET @Lov_Code = LTRIM(RTRIM(ISNULL(@Lov_Code, '')));
    SET @Flag = UPPER(LTRIM(RTRIM(ISNULL(@Flag, ''))));
    SET @Start = CASE WHEN ISNULL(@Start, 0) < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN ISNULL(@Length, 0) <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(ISNULL(@SortColumnDir, N'')) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    IF (@Flag IN ('M', 'LI'))
    BEGIN
        SET @SortColumn = CASE
            WHEN @SortColumn IN (N'Lov_Column', N'Display_Text', N'DisplayOrder', N'IsActive') THEN @SortColumn
            ELSE N'DisplayOrder'
        END;

        ;WITH MasterRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Column, '') AS Lov_Code,
                CAST('' AS VARCHAR(500)) AS Lov_Desc,
                ISNULL(MAX(Display_Text), '') AS Display_Text,
                ISNULL(MIN(DisplayOrder), 0) AS DisplayOrder,
                CAST(1 AS BIT) AS IsActive,
                CAST(0 AS BIT) AS IsDeleted,
                CAST(ISNULL(MAX(DisplayOrder), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
              AND ISNULL(Lov_Column, '') <> ''
            GROUP BY Lov_Column
        ),
        FilteredRows AS
        (
            SELECT *
            FROM MasterRows
            WHERE @SearchValue = N''
               OR Lov_Column LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT COUNT(1) AS RecordsTotal
        FROM MasterRows;

        ;WITH MasterRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Column, '') AS Lov_Code,
                CAST('' AS VARCHAR(500)) AS Lov_Desc,
                ISNULL(MAX(Display_Text), '') AS Display_Text,
                ISNULL(MIN(DisplayOrder), 0) AS DisplayOrder,
                CAST(1 AS BIT) AS IsActive,
                CAST(0 AS BIT) AS IsDeleted,
                CAST(ISNULL(MAX(DisplayOrder), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
              AND ISNULL(Lov_Column, '') <> ''
            GROUP BY Lov_Column
        ),
        FilteredRows AS
        (
            SELECT *
            FROM MasterRows
            WHERE @SearchValue = N''
               OR Lov_Column LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT COUNT(1) AS RecordsFiltered
        FROM FilteredRows;

        ;WITH MasterRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Column, '') AS Lov_Code,
                CAST('' AS VARCHAR(500)) AS Lov_Desc,
                ISNULL(MAX(Display_Text), '') AS Display_Text,
                ISNULL(MIN(DisplayOrder), 0) AS DisplayOrder,
                CAST(1 AS BIT) AS IsActive,
                CAST(0 AS BIT) AS IsDeleted,
                CAST(ISNULL(MAX(DisplayOrder), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
              AND ISNULL(Lov_Column, '') <> ''
            GROUP BY Lov_Column
        ),
        FilteredRows AS
        (
            SELECT *
            FROM MasterRows
            WHERE @SearchValue = N''
               OR Lov_Column LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT *
        FROM FilteredRows
        ORDER BY
            CASE WHEN @SortColumn = N'Lov_Column' AND @SortColumnDir = N'ASC' THEN Lov_Column END ASC,
            CASE WHEN @SortColumn = N'Lov_Column' AND @SortColumnDir = N'DESC' THEN Lov_Column END DESC,
            CASE WHEN @SortColumn = N'Display_Text' AND @SortColumnDir = N'ASC' THEN Display_Text END ASC,
            CASE WHEN @SortColumn = N'Display_Text' AND @SortColumnDir = N'DESC' THEN Display_Text END DESC,
            CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'ASC' THEN DisplayOrder END ASC,
            CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'DESC' THEN DisplayOrder END DESC,
            CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
            CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
            Lov_Column ASC
        OFFSET @Start ROWS
        FETCH NEXT @Length ROWS ONLY;

        RETURN;
    END;

    IF (@Flag IN ('D', 'LDI'))
    BEGIN
        SET @SortColumn = CASE
            WHEN @SortColumn IN (N'Lov_Code', N'Lov_Desc', N'Display_Text', N'DisplayOrder', N'IsActive') THEN @SortColumn
            ELSE N'DisplayOrder'
        END;

        ;WITH DetailRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Code, '') AS Lov_Code,
                ISNULL(Lov_Desc, '') AS Lov_Desc,
                ISNULL(Display_Text, '') AS Display_Text,
                ISNULL(DisplayOrder, 0) AS DisplayOrder,
                ISNULL(IsActive, 0) AS IsActive,
                ISNULL(IsDeleted, 0) AS IsDeleted,
                CAST(ISNULL((
                    SELECT MAX(DisplayOrder)
                    FROM dbo.LOV_MASTER
                    WHERE Lov_Column = @Lov_Column
                      AND ISNULL(IsDeleted, 0) = 0
                ), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE Lov_Column = @Lov_Column
              AND ISNULL(Lov_Column, '') <> ISNULL(Lov_Code, '')
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
        ),
        FilteredRows AS
        (
            SELECT *
            FROM DetailRows
            WHERE @SearchValue = N''
               OR Lov_Code LIKE N'%' + @SearchValue + N'%'
               OR Lov_Desc LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT COUNT(1) AS RecordsTotal
        FROM DetailRows;

        ;WITH DetailRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Code, '') AS Lov_Code,
                ISNULL(Lov_Desc, '') AS Lov_Desc,
                ISNULL(Display_Text, '') AS Display_Text,
                ISNULL(DisplayOrder, 0) AS DisplayOrder,
                ISNULL(IsActive, 0) AS IsActive,
                ISNULL(IsDeleted, 0) AS IsDeleted,
                CAST(ISNULL((
                    SELECT MAX(DisplayOrder)
                    FROM dbo.LOV_MASTER
                    WHERE Lov_Column = @Lov_Column
                      AND ISNULL(IsDeleted, 0) = 0
                ), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE Lov_Column = @Lov_Column
              AND ISNULL(Lov_Column, '') <> ISNULL(Lov_Code, '')
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
        ),
        FilteredRows AS
        (
            SELECT *
            FROM DetailRows
            WHERE @SearchValue = N''
               OR Lov_Code LIKE N'%' + @SearchValue + N'%'
               OR Lov_Desc LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT COUNT(1) AS RecordsFiltered
        FROM FilteredRows;

        ;WITH DetailRows AS
        (
            SELECT
                ISNULL(Lov_Column, '') AS Lov_Column,
                ISNULL(Lov_Code, '') AS Lov_Code,
                ISNULL(Lov_Desc, '') AS Lov_Desc,
                ISNULL(Display_Text, '') AS Display_Text,
                ISNULL(DisplayOrder, 0) AS DisplayOrder,
                ISNULL(IsActive, 0) AS IsActive,
                ISNULL(IsDeleted, 0) AS IsDeleted,
                CAST(ISNULL((
                    SELECT MAX(DisplayOrder)
                    FROM dbo.LOV_MASTER
                    WHERE Lov_Column = @Lov_Column
                      AND ISNULL(IsDeleted, 0) = 0
                ), 0) + 1 AS BIGINT) AS MaxDisplay_Seq_No
            FROM dbo.LOV_MASTER
            WHERE Lov_Column = @Lov_Column
              AND ISNULL(Lov_Column, '') <> ISNULL(Lov_Code, '')
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(IsActive, 0) = 1
        ),
        FilteredRows AS
        (
            SELECT *
            FROM DetailRows
            WHERE @SearchValue = N''
               OR Lov_Code LIKE N'%' + @SearchValue + N'%'
               OR Lov_Desc LIKE N'%' + @SearchValue + N'%'
               OR Display_Text LIKE N'%' + @SearchValue + N'%'
        )
        SELECT *
        FROM FilteredRows
        ORDER BY
            CASE WHEN @SortColumn = N'Lov_Code' AND @SortColumnDir = N'ASC' THEN Lov_Code END ASC,
            CASE WHEN @SortColumn = N'Lov_Code' AND @SortColumnDir = N'DESC' THEN Lov_Code END DESC,
            CASE WHEN @SortColumn = N'Lov_Desc' AND @SortColumnDir = N'ASC' THEN Lov_Desc END ASC,
            CASE WHEN @SortColumn = N'Lov_Desc' AND @SortColumnDir = N'DESC' THEN Lov_Desc END DESC,
            CASE WHEN @SortColumn = N'Display_Text' AND @SortColumnDir = N'ASC' THEN Display_Text END ASC,
            CASE WHEN @SortColumn = N'Display_Text' AND @SortColumnDir = N'DESC' THEN Display_Text END DESC,
            CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'ASC' THEN DisplayOrder END ASC,
            CASE WHEN @SortColumn = N'DisplayOrder' AND @SortColumnDir = N'DESC' THEN DisplayOrder END DESC,
            CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
            CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
            Lov_Code ASC
        OFFSET @Start ROWS
        FETCH NEXT @Length ROWS ONLY;

        RETURN;
    END;

    IF (@Flag IN ('E', 'LE'))
    BEGIN
        SELECT TOP (1)
            ISNULL(Lov_Column, '') AS Lov_Column,
            ISNULL(Lov_Code, '') AS Lov_Code,
            ISNULL(Lov_Desc, '') AS Lov_Desc,
            ISNULL(Display_Text, '') AS Display_Text,
            ISNULL(DisplayOrder, 0) AS DisplayOrder,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted,
            CAST(ISNULL(DisplayOrder, 0) AS BIGINT) AS MaxDisplay_Seq_No
        FROM dbo.LOV_MASTER
        WHERE Lov_Column = @Lov_Column
          AND ISNULL(IsDeleted, 0) = 0
          AND ISNULL(IsActive, 0) = 1
        ORDER BY ISNULL(DisplayOrder, 0) ASC, Lov_Column ASC;

        RETURN;
    END;

    IF (@Flag IN ('DE', 'LDE'))
    BEGIN
        SELECT TOP (1)
            ISNULL(Lov_Column, '') AS Lov_Column,
            ISNULL(Lov_Code, '') AS Lov_Code,
            ISNULL(Lov_Desc, '') AS Lov_Desc,
            ISNULL(Display_Text, '') AS Display_Text,
            ISNULL(DisplayOrder, 0) AS DisplayOrder,
            ISNULL(IsActive, 0) AS IsActive,
            ISNULL(IsDeleted, 0) AS IsDeleted,
            CAST(ISNULL(DisplayOrder, 0) AS BIGINT) AS MaxDisplay_Seq_No
        FROM dbo.LOV_MASTER
        WHERE Lov_Column = @Lov_Column
          AND Lov_Code = @Lov_Code
          AND ISNULL(IsDeleted, 0) = 0
          AND ISNULL(IsActive, 0) = 1
        ORDER BY ISNULL(DisplayOrder, 0) ASC, Lov_Code ASC;

        RETURN;
    END;

    SELECT COUNT(1) AS RecordsTotal WHERE 1 = 0;
    SELECT COUNT(1) AS RecordsFiltered WHERE 1 = 0;
    SELECT
        CAST('' AS VARCHAR(30)) AS Lov_Column,
        CAST('' AS VARCHAR(50)) AS Lov_Code,
        CAST('' AS VARCHAR(500)) AS Lov_Desc,
        CAST('' AS VARCHAR(500)) AS Display_Text,
        CAST(0 AS INT) AS DisplayOrder,
        CAST(0 AS BIT) AS IsActive,
        CAST(0 AS BIT) AS IsDeleted,
        CAST(0 AS BIGINT) AS MaxDisplay_Seq_No
    WHERE 1 = 0;
END
GO
