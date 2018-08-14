import {User} from '../users/user.model';


export class AddressDTO{
  id:number;
  addressLine1: string;
  addressLine2: string;
  billingAddress:boolean;
  cityId:number;
  landmark:string;
  latitude: number;
  longitude: number;
  pinCode: string;
  primaryAddress: boolean;
  shippingAddress: boolean;
  constructor(addressDTO?){
  }
}


export class Outlet{
  id:number;
  name:number;
  address:Address;
  category:string;
  contactPerson:string;
  contactPersonDesignation:string;
  contactNumber:number;
  expectedBusiness:string;
  constructor(){}
}


export class Country{
  id:number;
  iso:string;
  name:string;
  niceName:string;
  iso3:string;
  numCode:number;
  phoneCode:number;
  constructor() {};
}

export class Address{
  id:number;
  addressLine1: string;
  addressLine2: string;
  landmark:string;
  city:City
  pincode:string;
  longitude:number;
  latitude:number;
  primaryAddress:boolean;
  billingAddress:boolean;
  shippingAddress:boolean;
  constructor(){}
}

export class City{
  id:number;
  name:string;
  state:State;
}

export class State{
  id:number;
  name:string;
  country:Country;
}

export class OutsetSearchAddress{
  id:number;
  addressLine1:string;
  addressLine2:string;
  landmark:string;
  city:City;
  pincode:string;
  longitude:number;
  latitude:number;
  primaryAddress:boolean;
  billingAddress:boolean;
  shippingAddress:boolean;
}

export class Status{
  id:boolean;
  value:string;
  constructor(status?){}
}

export const STATUS:Status={
  id:true,
  value:"Active"
}

//
// {
//  "id": null,
//  "name": "test_new outlet",
//  "address": {
//    "id": null,
//    "addressLine1": "addressLine1",
//    "addressLine2": "addressLine2",
//    "landmark": null,
//    "city": {
//      "id": 34,
//      "name": "Bagpat",
//      "state": {
//        "id": 34,
//        "name": "Uttar Pradesh",
//        "country": {
//          "id": 99,
//          "iso": "IN",
//          "name": "INDIA",
//          "niceName": "India",
//          "iso3": "IND",
//          "numCode": 356,
//          "phoneCode": 91
//        }
//      }
//    },
//    "pincode": "12344",
//    "longitude": 123.223,
//    "latitude": 123.223,
//    "primaryAddress": true,
//    "billingAddress": true,
//    "shippingAddress": true
//  },
//  "category": "7696356947",
//  "contactPerson": "test",
//  "contactPersonDesignation": "Manager",
//  "contactNumber": "7696356947"
// }
