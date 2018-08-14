
export class BasicData{
    assignedOutlets: number;
    avgStoppingTime: number;
    checkedInUsersCount: number;
    metersTravelled: number;
    movingHours :string;
    outletsCovered:number;
    stationaryHours   : string;
    totalStops  : number;
    totalUsersCount   : number;

    constructor(){}
}

export class Graph{
    name    :   string;
    series  :   Data[];
    constructor(){}
}


export class BubbleData{
    x:number;
    y:number;
    r:number;

    constructor(){}
}


export class Data extends BubbleData{
    name:string;
    x:number;
    y:number;
    r:number;

    constructor(){super()};
}


export class BubbleGraphResult{
    avgNumber : number;
    aboveAvgCount : number;
    belowAvgCount :number;
    
    constructor(){}
}

export class UserStats{
    id:number;
    name:string;
    stationaryHours:number;
    movingHours:number;
    avgDistanceTravelled:number;
    assignedOutlets:number;
    coveredOutlets:number;
    totalStops :number;
    avgTime:number;
    constructor(){}
}

export class MapValue{
    name:string;
    value:number;
    constructor(){}
}

export class BarChartData{
    data:any;
    label:string;
    type:string;
    fill:string;
    backgroundColor:string;
    constructor(){}
}

export class BarChartDataNumber{
    data:number[];
    label:string;
    type:string;
    fill:string;
    backgroundColor:string;
    constructor(){}
}

export class BarChartDataObject{
    data:BubbleData[];
    label:string;
    type:string;
    fill:string;
    backgroundColor:string;
    constructor(){}
}

export class BarChartOverallData{
    names:string[];
    chartData:BarChartData[];
    constructor(){};
}