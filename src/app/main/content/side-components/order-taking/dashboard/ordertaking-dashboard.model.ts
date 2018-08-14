export class Pagination{
    first:boolean;
    last:boolean;
    number:number;
    numberOfElements:number;
    pageable:any;
    size:number;
    sort:string;
    total:number;
    totalElements:number;
    totalPages:number;
}

export class Day{
    id:string;
    value:string;
}

export class TopCategories{
    topItemValueWiseList:Item[];
    topItemVolumeWiseList:Item[];
    topCategoryValueWiseList:Item[];
    topCategoryVolumeWiseList:Item[];
    topItemSumValue:number;
    topItemSumVolume:number;
    totalItemSumValue:number;
    totalItemSumVolume:number;
    topCategorySumValue:number;
    topCategorySumVolume:number;
    totalCategorySumValue:number;
    totalCategorySumVolume:number;

    constructor(){}
}

export class Item{
    id:number;
    name:string;
    value:number;
    volume:number;
    percentValue:number;
    percentVolume:number;
    constructor(){}
}


export class FirstAndThirdCardData{
    approvedOrderCount: string;
    onholdOrderCount:  string;
    submittedOrderCount:  string;
    rejectedOrderCount: string;
    date: Date;
    totalOrderCount: string;
    dataDayOrPeriod:string;
    constructor(){}
}

export class FourthCardData{
    approvedOrderValueAvg: string;
    date:Date;
    onholdOrderValueAvg: string;
    rejectedOrderValueAvg: string;
    submittedOrderValueAvg: string;
    totalOrderValueAvg: string;
    dataDayOrPeriod:string;
    constructor(){}
}

export class ChartData{
    name:string;
    value:number;
    constructor(){}
}

export class SecondCardAndChartData{
    approvedOrderValue:string;
    approvedOrderVolume:string;
    date:Date;
    onholdOrderValue: string;
    onholdOrderVolume: string;
    rejectedOrderValue: string;
    rejectedOrderVolume: string;
    submittedOrderValue: string;
    submittedOrderVolume:string;
    totalOrderValue:string;
    totalOrderVolume:string;
    dataDayOrPeriod:string;
    constructor(){}
}

export class DataList extends Pagination{
    content:FirstAndThirdCardData[];
    constructor(){super()}
}