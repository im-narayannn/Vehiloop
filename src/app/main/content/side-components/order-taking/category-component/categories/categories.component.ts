import { Router } from '@angular/router';
import { IMAGE_END_POINT } from '../../../../../../core/security/global';
import { Component, ElementRef, OnInit, ViewChild,ViewEncapsulation } from '@angular/core';
import { CategoriesService } from './categories.service';
import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs/Observable';
import { fuseAnimations } from '../../../../../../core/animations';
import { MatPaginator, MatSort } from '@angular/material';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import 'rxjs/Subscription';
import { FuseUtils } from '../../../../../../core/fuseUtils';
import { Subscription } from 'rxjs/Subscription';

import { TreeModel } from 'ng2-tree';

import {Categories, Category,} from '../category/category.model';

@Component({
    selector   : 'categories-list',
    templateUrl: './categories.component.html',
    styleUrls  : ['./categories.component.scss'],
    animations : fuseAnimations
})
export class CategoriesComponent implements OnInit
{
    // dataSource: FilesDataSource | null;
    // displayedColumns = ['id', 'image', 'name', 'child_category'];

    onCategoryListChanged : Subscription;

    categoryListSize:number =0;

    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild('filter') filter: ElementRef;
    @ViewChild(MatSort) sort: MatSort;

    imageEndPoints = IMAGE_END_POINT;

    categories:Category[] = new Array<Category>();

    dropdownSettings = {};

    public tree: TreeModel;

    // seletecedCategory:string;

    categoriesTree : TreeModel [] = new Array<TreeModel>();
    
    categoryList: Category[] = new Array<Category>();

    constructor(
        private categoriesService: CategoriesService,
        private router : Router
    )
    {
    }

    ngOnInit()
    {
        this.onCategoryListChanged = this.categoriesService.onCategoriesChanged.subscribe(
            (response:Categories)=>{
                if(response.content){
                    this.categoryListSize   =   response.totalElements;
                    this.categoryList = response.content;
                    this.initializeCategoryTree(this.categoryList);
                }
            }
        );                  
    }

    handleSelected(event:any){
        this.router.navigate(["/xyloop/otak/categories/"+event.node.node.id]);
    }


    getImageClass(value:string){
        if(value){
            if(value.includes("/")){
                return "avatar-changes";
            }
            else{
                return "product-image";
            }
        }
        else{
            return "product-image";
        }
        
    }

    getImagePath(value:string){
        if(value){
            if(value.includes("/")){
                return this.imageEndPoints+value;
            }
            else{
                return "assets/images/ecommerce/product-image-placeholder.png";
            }
        }
        else{
            return "assets/images/ecommerce/product-image-placeholder.png";
        }
        
    }
    
    initializeCategoryTree(categories:Category[]){
        
        this.categoriesTree = new Array<TreeModel>();
        categories.forEach(cat=>{
            let categoryTree :TreeModel = {
               id:cat.id,
               value: cat.categoryImagePath?cat.categoryImagePath:cat.name,
               settings: {
                isCollapsedOnInit: true,
                rightMenu: false,
               },
               additionalData:[cat.name]
            } 
            if(cat.childCategory){
                let treeModel = this.checkCategory(cat,categoryTree);
                if(treeModel){
                    categoryTree.children.push(this.checkCategory(cat,categoryTree));
                }
            }
            this.categoriesTree.push(categoryTree);            
        })
        this.tree = {
            id:0,
            value: "All Categories",
            children : this.categoriesTree,
            additionalData:["All Categories"]
        }
    }

    checkCategory(category:Category,treeLoop:TreeModel):TreeModel{
        let internalChild =  new Array<TreeModel>();
        let childList:Category[] = category.childCategory;
        childList.forEach(val=>{
            let categoryTree:TreeModel={
                id: val.id,
                value : val.categoryImagePath?val.categoryImagePath:val.name,
                settings: {
                    isCollapsedOnInit: true,
                    rightMenu: false,
                },
                additionalData:[val.name]
            }
            if(val.childCategory){
                let treeModel = this.checkCategory(val,categoryTree);
                if(treeModel){
                    categoryTree.children.push(this.checkCategory(val,categoryTree));
                }    
            }
            internalChild.push(categoryTree);
        });
        treeLoop.children = internalChild;
        return treeLoop;
    }
}

// export class FilesDataSource extends DataSource<any>
// {
//     _filterChange = new BehaviorSubject('');
//     _filteredDataChange = new BehaviorSubject('');

//     get filteredData(): any
//     {
//         return this._filteredDataChange.value;
//     }

//     set filteredData(value: any)
//     {
//         this._filteredDataChange.next(value);
//     }

//     get filter(): string
//     {
//         return this._filterChange.value;
//     }

//     set filter(filter: string)
//     {
//         this._filterChange.next(filter);
//     }

//     constructor(
//         private categoriesService: CategoriesService,
//         private _paginator: MatPaginator,
//         private _sort: MatSort
//     )
//     {
//         super();
//         this.filteredData = this.categoriesService.categoryList;
//     }

//     /** Connect function called by the table to retrieve one stream containing the data to render. */
//     connect(): Observable<any[]>
//     {
//         const displayDataChanges = [
//             this.categoriesService.onCategoriesChanged,
//             this._paginator.page,
//             this._filterChange,
//             this._sort.sortChange
//         ];

//         return Observable.merge(...displayDataChanges).map(() => {
//             let data = this.categoriesService.categoryList.slice();

//             data = this.filterData(data);

//             this.filteredData = [...data];

//             data = this.sortData(data);

//             // Grab the page's slice of data.
//             const startIndex = this._paginator.pageIndex * this._paginator.pageSize;
//             return data.splice(startIndex, this._paginator.pageSize);
//         });
//     }


//     filterData(data)
//     {
//         if ( !this.filter )
//         {
//             return data;
//         }
//         return FuseUtils.filterArrayByString(data, this.filter);
//     }

//     sortData(data): any[]
//     {
//         if ( !this._sort.active || this._sort.direction === '' )
//         {
//             return data;
//         }

//         return data.sort((a, b) => {
//             let propertyA: number | string = '';
//             let propertyB: number | string = '';

//             switch ( this._sort.active )
//             {
//                 case 'id':
//                     [propertyA, propertyB] = [a.id, b.id];
//                     break;
//                 case 'name':
//                     [propertyA, propertyB] = [a.name, b.name];
//                     break;
//                 case 'categories':
//                     [propertyA, propertyB] = [a.categories[0], b.categories[0]];
//                     break;
//             }

//             const valueA = isNaN(+propertyA) ? propertyA : +propertyA;
//             const valueB = isNaN(+propertyB) ? propertyB : +propertyB;

//             return (valueA < valueB ? -1 : 1) * (this._sort.direction === 'asc' ? 1 : -1);
//         });
//     }

//     disconnect()
//     {
//     }
// }
