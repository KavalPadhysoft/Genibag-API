CREATE OR ALTER PROCEDURE dbo.SP_ClientCompanies_Get
    @Id BIGINT = 0,
    @IndustryId BIGINT = NULL,
    @SubIndustryId BIGINT = NULL,
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'Company_Name',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) > 0
    BEGIN
        SELECT
            C.Id,
            C.Company_Name,
            C.Contact_Person,
            C.Designation,
            C.Industry_Id,
            I.Name AS Industry_Name,
            C.SubIndustry_Id,
            SI.Name AS SubIndustry_Name,
            C.Mobile_No,
            C.Alternate_Mobile_No,
            C.Email,
            C.Website,
            C.Address,
            C.City,
            CT.Name AS City_Name,
            C.State_Id,
            SM.Name AS State_Name,
            C.Country,
            CM.Name AS Country_Name,
            C.GST_No,
            C.Remarks,
            C.IsActive,
            C.IsDeleted
        FROM dbo.ClientCompanies C
        LEFT JOIN dbo.Industry I ON I.Id = C.Industry_Id
        LEFT JOIN dbo.Industry SI ON SI.Id = C.SubIndustry_Id
        LEFT JOIN dbo.CountryMaster CM ON CM.Id = C.Country
        LEFT JOIN dbo.StateMaster SM ON SM.Id = C.State_Id
        LEFT JOIN dbo.CityMaster CT ON CT.Id = C.City
        WHERE C.Id = @Id
          AND ISNULL(C.IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN @Start < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN @Length <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(@SortColumnDir) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'Company_Name', N'Contact_Person', N'Email', N'Industry_Name', N'IsActive') THEN @SortColumn
        ELSE N'Company_Name'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH CompanyRows AS
    (
        SELECT
            C.Id,
            C.Company_Name,
            C.Contact_Person,
            C.Designation,
            C.Industry_Id,
            I.Name AS Industry_Name,
            C.SubIndustry_Id,
            SI.Name AS SubIndustry_Name,
            C.Mobile_No,
            C.Alternate_Mobile_No,
            C.Email,
            C.Website,
            C.Address,
            C.City,
            CT.Name AS City_Name,
            C.State_Id,
            SM.Name AS State_Name,
            C.Country,
            CM.Name AS Country_Name,
            C.GST_No,
            C.Remarks,
            C.IsActive,
            C.IsDeleted
        FROM dbo.ClientCompanies C
        LEFT JOIN dbo.Industry I ON I.Id = C.Industry_Id
        LEFT JOIN dbo.Industry SI ON SI.Id = C.SubIndustry_Id
        LEFT JOIN dbo.CountryMaster CM ON CM.Id = C.Country
        LEFT JOIN dbo.StateMaster SM ON SM.Id = C.State_Id
        LEFT JOIN dbo.CityMaster CT ON CT.Id = C.City
        WHERE ISNULL(C.IsDeleted, 0) = 0
          AND (@IndustryId IS NULL OR C.Industry_Id = @IndustryId)
          AND (@SubIndustryId IS NULL OR C.SubIndustry_Id = @SubIndustryId)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM CompanyRows
        WHERE @SearchValue = N''
           OR Company_Name LIKE N'%' + @SearchValue + N'%'
           OR Contact_Person LIKE N'%' + @SearchValue + N'%'
           OR Email LIKE N'%' + @SearchValue + N'%'
           OR Mobile_No LIKE N'%' + @SearchValue + N'%'
           OR Industry_Name LIKE N'%' + @SearchValue + N'%'
           OR City_Name LIKE N'%' + @SearchValue + N'%'
           OR State_Name LIKE N'%' + @SearchValue + N'%'
           OR Country_Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM CompanyRows;

    ;WITH CompanyRows AS
    (
        SELECT
            C.Id,
            C.Company_Name,
            C.Contact_Person,
            C.Designation,
            C.Industry_Id,
            I.Name AS Industry_Name,
            C.SubIndustry_Id,
            SI.Name AS SubIndustry_Name,
            C.Mobile_No,
            C.Alternate_Mobile_No,
            C.Email,
            C.Website,
            C.Address,
            C.City,
            CT.Name AS City_Name,
            C.State_Id,
            SM.Name AS State_Name,
            C.Country,
            CM.Name AS Country_Name,
            C.GST_No,
            C.Remarks,
            C.IsActive,
            C.IsDeleted
        FROM dbo.ClientCompanies C
        LEFT JOIN dbo.Industry I ON I.Id = C.Industry_Id
        LEFT JOIN dbo.Industry SI ON SI.Id = C.SubIndustry_Id
        LEFT JOIN dbo.CountryMaster CM ON CM.Id = C.Country
        LEFT JOIN dbo.StateMaster SM ON SM.Id = C.State_Id
        LEFT JOIN dbo.CityMaster CT ON CT.Id = C.City
        WHERE ISNULL(C.IsDeleted, 0) = 0
          AND (@IndustryId IS NULL OR C.Industry_Id = @IndustryId)
          AND (@SubIndustryId IS NULL OR C.SubIndustry_Id = @SubIndustryId)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM CompanyRows
        WHERE @SearchValue = N''
           OR Company_Name LIKE N'%' + @SearchValue + N'%'
           OR Contact_Person LIKE N'%' + @SearchValue + N'%'
           OR Email LIKE N'%' + @SearchValue + N'%'
           OR Mobile_No LIKE N'%' + @SearchValue + N'%'
           OR Industry_Name LIKE N'%' + @SearchValue + N'%'
           OR City_Name LIKE N'%' + @SearchValue + N'%'
           OR State_Name LIKE N'%' + @SearchValue + N'%'
           OR Country_Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH CompanyRows AS
    (
        SELECT
            C.Id,
            C.Company_Name,
            C.Contact_Person,
            C.Designation,
            C.Industry_Id,
            I.Name AS Industry_Name,
            C.SubIndustry_Id,
            SI.Name AS SubIndustry_Name,
            C.Mobile_No,
            C.Alternate_Mobile_No,
            C.Email,
            C.Website,
            C.Address,
            C.City,
            CT.Name AS City_Name,
            C.State_Id,
            SM.Name AS State_Name,
            C.Country,
            CM.Name AS Country_Name,
            C.GST_No,
            C.Remarks,
            C.IsActive,
            C.IsDeleted
        FROM dbo.ClientCompanies C
        LEFT JOIN dbo.Industry I ON I.Id = C.Industry_Id
        LEFT JOIN dbo.Industry SI ON SI.Id = C.SubIndustry_Id
        LEFT JOIN dbo.CountryMaster CM ON CM.Id = C.Country
        LEFT JOIN dbo.StateMaster SM ON SM.Id = C.State_Id
        LEFT JOIN dbo.CityMaster CT ON CT.Id = C.City
        WHERE ISNULL(C.IsDeleted, 0) = 0
          AND (@IndustryId IS NULL OR C.Industry_Id = @IndustryId)
          AND (@SubIndustryId IS NULL OR C.SubIndustry_Id = @SubIndustryId)
    ),
    FilteredRows AS
    (
        SELECT *
        FROM CompanyRows
        WHERE @SearchValue = N''
           OR Company_Name LIKE N'%' + @SearchValue + N'%'
           OR Contact_Person LIKE N'%' + @SearchValue + N'%'
           OR Email LIKE N'%' + @SearchValue + N'%'
           OR Mobile_No LIKE N'%' + @SearchValue + N'%'
           OR Industry_Name LIKE N'%' + @SearchValue + N'%'
           OR City_Name LIKE N'%' + @SearchValue + N'%'
           OR State_Name LIKE N'%' + @SearchValue + N'%'
           OR Country_Name LIKE N'%' + @SearchValue + N'%'
    )
    SELECT *
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'Company_Name' AND @SortColumnDir = N'ASC' THEN Company_Name END ASC,
        CASE WHEN @SortColumn = N'Company_Name' AND @SortColumnDir = N'DESC' THEN Company_Name END DESC,
        CASE WHEN @SortColumn = N'Contact_Person' AND @SortColumnDir = N'ASC' THEN Contact_Person END ASC,
        CASE WHEN @SortColumn = N'Contact_Person' AND @SortColumnDir = N'DESC' THEN Contact_Person END DESC,
        CASE WHEN @SortColumn = N'Email' AND @SortColumnDir = N'ASC' THEN Email END ASC,
        CASE WHEN @SortColumn = N'Email' AND @SortColumnDir = N'DESC' THEN Email END DESC,
        CASE WHEN @SortColumn = N'Industry_Name' AND @SortColumnDir = N'ASC' THEN Industry_Name END ASC,
        CASE WHEN @SortColumn = N'Industry_Name' AND @SortColumnDir = N'DESC' THEN Industry_Name END DESC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'ASC' THEN IsActive END ASC,
        CASE WHEN @SortColumn = N'IsActive' AND @SortColumnDir = N'DESC' THEN IsActive END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;

