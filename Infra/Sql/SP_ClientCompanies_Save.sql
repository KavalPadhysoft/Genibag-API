CREATE OR ALTER PROCEDURE [dbo].[SP_ClientCompanies_Save]
    @Id BIGINT = 0,
    @Company_Name NVARCHAR(250) = N'',
    @Contact_Person NVARCHAR(200) = N'',
    @Designation NVARCHAR(200) = NULL,
    @Industry_Id BIGINT = NULL,
    @SubIndustry_Id BIGINT = NULL,
    @Mobile_No VARCHAR(20) = '',
    @Alternate_Mobile_No VARCHAR(20) = NULL,
    @Email NVARCHAR(250) = NULL,
    @Website NVARCHAR(250) = NULL,
    @Address NVARCHAR(MAX) = NULL,
    @City BIGINT = NULL,
    @State_Id BIGINT = NULL,
    @Country BIGINT = NULL,
    @GST_No NVARCHAR(50) = NULL,
    @Remarks NVARCHAR(MAX) = NULL,
    @IsActive BIT = 1,
    @Operated_By BIGINT = 0,
    @Action VARCHAR(20) = 'INSERT',
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    SET @Company_Name = LTRIM(RTRIM(ISNULL(@Company_Name, N'')));
    SET @Contact_Person = LTRIM(RTRIM(ISNULL(@Contact_Person, N'')));
    SET @Mobile_No = LTRIM(RTRIM(ISNULL(@Mobile_No, '')));
    SET @Email = NULLIF(LTRIM(RTRIM(ISNULL(@Email, N''))), N'');
    SET @GST_No = NULLIF(UPPER(LTRIM(RTRIM(ISNULL(@GST_No, N'')))), N'');

    IF @Company_Name = N''
    BEGIN
        SET @response = 'E|Company name is required.';
        RETURN;
    END;

    IF @Contact_Person = N''
    BEGIN
        SET @response = 'E|Contact person is required.';
        RETURN;
    END;

    IF @Mobile_No = '' OR @Mobile_No LIKE '%[^0-9]%' OR LEN(@Mobile_No) <> 10
    BEGIN
        SET @response = 'E|Mobile number must be exactly 10 digits.';
        RETURN;
    END;

    IF @Email IS NULL OR @Email NOT LIKE '%_@_%._%'
    BEGIN
        SET @response = 'E|Please enter a valid email address.';
        RETURN;
    END;

    IF @Industry_Id IS NULL OR NOT EXISTS (SELECT 1 FROM dbo.Industry WHERE Id = @Industry_Id AND ISNULL(Parent_Id, 0) = 0 AND ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0)
    BEGIN
        SET @response = 'E|Please select a valid industry.|0';
        RETURN;
    END;

    IF @SubIndustry_Id IS NULL OR NOT EXISTS (SELECT 1 FROM dbo.Industry WHERE Id = @SubIndustry_Id AND Parent_Id = @Industry_Id AND ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0)
    BEGIN
        SET @response = 'E|Please select a valid sub industry.|0';
        RETURN;
    END;

    IF @Country IS NULL
       OR NOT EXISTS
       (
            SELECT 1
            FROM dbo.CountryMaster
            WHERE Id = @Country
              AND ISNULL(IsActive, 1) = 1
              AND ISNULL(IsDeleted, 0) = 0
       )
    BEGIN
        SET @response = 'E|Please select a valid country.|0';
        RETURN;
    END;

    IF @State_Id IS NULL
       OR NOT EXISTS
       (
            SELECT 1
            FROM dbo.StateMaster
            WHERE Id = @State_Id
              AND Country_Id = @Country
              AND ISNULL(IsActive, 1) = 1
              AND ISNULL(IsDeleted, 0) = 0
       )
    BEGIN
        SET @response = 'E|Please select a valid state.|0';
        RETURN;
    END;

    IF @City IS NULL
       OR NOT EXISTS
       (
            SELECT 1
            FROM dbo.CityMaster
            WHERE Id = @City
              AND Country_Id = @Country
              AND State_Id = @State_Id
              AND ISNULL(IsActive, 1) = 1
              AND ISNULL(IsDeleted, 0) = 0
       )
    BEGIN
        SET @response = 'E|Please select a valid city.|0';
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.ClientCompanies
        WHERE ISNULL(IsDeleted, 0) = 0
          AND UPPER(LTRIM(RTRIM(ISNULL(Company_Name, N'')))) = UPPER(@Company_Name)
          AND Id <> ISNULL(@Id, 0)
    )
    BEGIN
        SET @response = 'E|Client company already exists.';
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.ClientCompanies
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ISNULL(Email, N'') = @Email
          AND Id <> ISNULL(@Id, 0)
    )
    BEGIN
        SET @response = 'E|Email address already exists.';
        RETURN;
    END;

    IF ISNULL(@Id, 0) = 0 OR UPPER(ISNULL(@Action, '')) = 'INSERT'
    BEGIN
        INSERT INTO dbo.ClientCompanies
        (
            Company_Name,
            Contact_Person,
            Designation,
            Industry_Id,
            SubIndustry_Id,
            Mobile_No,
            Alternate_Mobile_No,
            Email,
            Website,
            Address,
            City,
            State_Id,
            Country,
            GST_No,
            Remarks,
            IsActive,
            IsDeleted
        )
        VALUES
        (
            @Company_Name,
            @Contact_Person,
            @Designation,
            @Industry_Id,
            @SubIndustry_Id,
            @Mobile_No,
            @Alternate_Mobile_No,
            @Email,
            @Website,
            @Address,
            @City,
            @State_Id,
            @Country,
            @GST_No,
            @Remarks,
            ISNULL(@IsActive, 1),
            0
        );

        SET @Id = SCOPE_IDENTITY();
        SET @response = 'S|Client company created successfully.|' + CAST(@Id AS VARCHAR(20));
        RETURN;
    END;

    UPDATE dbo.ClientCompanies
    SET
        Company_Name = @Company_Name,
        Contact_Person = @Contact_Person,
        Designation = @Designation,
        Industry_Id = @Industry_Id,
        SubIndustry_Id = @SubIndustry_Id,
        Mobile_No = @Mobile_No,
        Alternate_Mobile_No = @Alternate_Mobile_No,
        Email = @Email,
        Website = @Website,
        Address = @Address,
        City = @City,
        State_Id = @State_Id,
        Country = @Country,
        GST_No = @GST_No,
        Remarks = @Remarks,
        IsActive = ISNULL(@IsActive, 1)
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Client company not found.';
        RETURN;
    END;

    SET @response = 'S|Client company updated successfully.|' + CAST(@Id AS VARCHAR(20));
END;
