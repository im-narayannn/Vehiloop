
export const DAILY = "Daily";
export const WEEKLY = "Weekly";
export const MONTHLY = "Monthly";
export const YEARLY = "Yearly";


export class BasicData{
    completedTaskPercentage:number;
    pendingTaskPercentage:number;
    visitCompletionPercentage:number;
    avgCollectedPayment:number;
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



export class NewReport{
    assigneeTaskReportList:AssigneeTaskReport[];
    averageLineOfCompletedTask:number;
    averageLineOfPendingTask:number;
    id: number;
    parentId:number
    previousTotalCompletedVisitTaskPercent: number;
    previousTotalPendingTaskPercent: number;
    totalAssignedUsers: number;
    totalCompletedTaskPercent: number;
    totalCompletedVisitTaskPercent:number;
    totalPendingTaskPercent:number;
    year:number;

    constructor(){}
}

export class AssigneeTaskReport{
    completedAssignedVisitTask: number;
    completedTask: number;
    completedTaskPercent: number;
    currentAssignee: number;
    currentAssigneeName: string;
    pendingTask:number;
    pendingTaskPercent:number;
    totalAssignedTask:number;
    totalAssignedVisitTask:number;

    constructor(){}
}

export class UserStats{
    name: string;
    assignedTasks:number;
    completedTasks:number;
    assignedVisit:number;
    completedVisits:number;
    collectedPayment:number;
    constructor(){}
}
export class AllBarCharData{
    labels:string[];
    datasets:BarChartData[];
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
    borderWidth:number;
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

//   User Performance chart
// {
//     "id": 2,
//     "name": "Raghav",
//     "avgTeamTaskCompletionPercentage": 88.9,
//     "avgUserTaskCompletionPercentage": 76.34,
//     "avgTeamPaymentPercentage": 67,
//     "avgUserPaymentPercentage": 59,
//     "avgTeamTaskPendingPercentage": 89,
//     "avgUserTaskPendingPercentage": 67,
//     "avgTeamVisitPercentage": 95,
//     "avgUserVisitPendingPercentage": 34
//     }