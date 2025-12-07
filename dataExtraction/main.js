const { default: axios } = require("axios")
const cheerio = require("cheerio");
const { google } = require("googleapis");
const { headers, countriesMapper } = require('./constants');

const getHtml = async (countryCode, gender)=>{
    try{
        const response = await axios.get(`https://ratings.fide.com/incl_search_l.php?search=&search_rating=all&search_country=${countryCode}&search_title=all&search_other_title=all&search_year=undefined&search_low=0&search_high=3500&search_inactive=on&search_exrated=off&search_radio=rating&search_bday_start=all&search_bday_end=all&search_radio=rating&search_asc=descending&search_gender=${gender}&simple=0`, {
            headers: headers
        });

    return response.data;
    }catch(error){
        console.error("Error fetching HTML:", error);
        throw error;
    }
}

const extractPlayersData = (html, gender)=>{
    const $ = cheerio.load(html);
    const players = [];
    
    $('#table_results tbody tr').each((index, element) => {
        const fideId = $(element).find('td[data-label="FIDEID"]').text().trim();
        const nameElement = $(element).find('td[data-label="Name"] a');
        const name = nameElement.text().trim();
        let title = $(element).find('td[data-label="title"]').text().trim();
        title = title ? title.split(' ')[0] : '';
        const trainerTitle = $(element).find('td[data-label="Train. Ttl."] span').text().trim();
        const federation = $(element).find('td.flag-wrapper').text().trim().replace(/\s+/g, ' ');
        
        const ratings = $(element).find('td[data-label="Rtg"]');
        const standardRating = ratings.eq(0).text().trim();
        const rapidRating = ratings.eq(1).text().trim();
        const blitzRating = ratings.eq(2).text().trim();
        
        const birthYear = $(element).find('td[data-label="B-Year"]').text().trim();
        const age = 2025 - parseInt(birthYear, 10);
        
        players.push([
            fideId,
            name,
            gender,
            title,
            trainerTitle,
            federation,
            parseInt(standardRating, 10) || 0,
            parseInt(rapidRating, 10) || 0,
            parseInt(blitzRating, 10) || 0,
            parseInt(birthYear, 10),
            age
        ]);
    });
    
    return players;
}

const appendSheet = async (values, key) => {
  const auth = new google.auth.GoogleAuth({
    keyFile: "./key.json",
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const sheets = google.sheets({ version: "v4", auth });

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: "1u_KhwhSz8jsxYUU0aXg6Ie1XbAR1DFPz0huKsKBjgo8",
      range: "players!A1",
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values },
    });
    console.log(`✅ Appended ${values.length} rows`);
  } catch (error) {
    console.error("❌ Error appending to sheet:", error.message);
  }
}

const collectPlayersData = async ()=>{
    for(const country in countriesMapper){
        const countryCode = countriesMapper[country];
        const pageHtml = await getHtml(countryCode, 'M');
        const playersData = extractPlayersData(pageHtml, 'Male');
        await appendSheet(playersData);
        const femalePageHtml = await getHtml(countryCode, 'F');
        const femalePlayersData = extractPlayersData(femalePageHtml, 'Female');
        await appendSheet(femalePlayersData);
        console.log(`Processed country: ${country} (${countryCode}) with ${playersData.length} players.`);
    }
}

collectPlayersData().then(result => {
    console.log("Data extraction completed.");
});