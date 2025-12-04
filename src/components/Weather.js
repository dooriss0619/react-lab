const Weather = () => {
    const Key= '6781ddfeb516e448d8dd997601736126';

    
    //상태관리
    const [weather,setWeather]=useState(null);
    const [iconUrl,setIconUrl] = useState('');
    const [error,setError] = useState(null);
    const [loading,setLoading] = useState(false);
    /*
    * 날씨 정보를 가져오기
    */
    const fetchWeather = async (lat,lon)=>{
        try{
            //에러는 없고 읽기 시작
            setError('');
            setLoading(true);
            const URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric&lang=kr`;
            const res = await axios.get(URL);
            setWeather(res.data);
        //아이콘 가져오기
        const iconCode = res.data.weather[0].icon;
        const ICON = `https://openweathermap.org/img/wn/10d@2x.png`;
        setIconUrl(ICON);
        } catch(err){
            setError("날씨 정보를 가져올 수 없습니다." + err.message);
        } finally{
            setLoading(false);
        }
    }
    
    //컴포넌트 실행 시 딱 한 번 실행
    useEffect(()=>{
        const options={
            enableHighAccuracy:true, //가능한 정확하게
            timeout :5000,//5초 안에 못가져오면 에러
            maximunAge:0 // 캐시된 위치를 쓰지 않기
        }
        //
        if("geolocaiton"in navigator) {
            //위치정보 사용 가능
            navigator.geolocation.getCurrentPosition((position)=>{
                const {latitude, longitude} = Position.coords;
                //날씨API를 호출
                fetchWeather(latitude,longitude);
            },
            (err)=>{
                setError('위치 정보를 가져올 수 없습니다' +err.message);
            },
            options);
        } else{
            setError('이 브라우저에서는 위치 정보 사용이 불가능합니다');
        }
    },[]);
    return (
    <div id="weather-page">
        {loading && <p className="loading">날씨 정보를 가져오는 중...</p>}
        {error && <p className="error">{error}</p>}
        {!weather && <p>위치 정보를 기다리는 중...</p>}

        {
            weather&&(
            <>
                <h2>현재 위치 기준 날씨</h2>
                <p>도시 : {weather.name}</p>
                <p>기온 : {weather.main.temp}℃</p>
                <p>체감온도 : {weather.main.feels_like}℃</p>
                <p>날씨 설명 : {weather.weather[0].describe}</p>
            {
                iconUrl && <img scr={iconUrl} alt={weather.weather[0].description} />
            }
            </>
    )
}
    </div>
    )
}

export default Weather
