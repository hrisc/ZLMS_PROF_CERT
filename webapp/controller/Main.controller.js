sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	"sap/m/MessageBox"
], function (JSONModel, Controller, Filter, FilterOperator, Sorter, MessageBox) {
	"use strict";

	return Controller.extend("com.adlsa.lms.certificate.report.controller.main", {
		onInit: function () {
			this.oView = this.getView();
			this._bDescendingSort = false;
			this.oRouter = this.getOwnerComponent().getRouter();
			this.oRouter.getRoute("Main").attachPatternMatched(this._onMainPageNavigation, this);
		},
		onExit: function () {
			this.oRouter.getRoute("Main").detachPatternMatched(this._onMainPageNavigation, this);
			
		},
		onBeforeExport: function (oEvent) {
			var mExcelSettings = oEvent.getParameter("exportSettings");

			if (mExcelSettings.url) {
				return;
			}
		},
		_onMainPageNavigation: function(oEvent){
			this.getView().byId("LineItemsSmartTable").rebindTable(true);
		},
		onNavigationPressed: function (oEvent) {
			var ReqNo = oEvent.getSource().getBindingContext().getObject().ReqNo;
			this.getOwnerComponent().getHelper().then(function (oHelper) {
				var oNextUIState = oHelper.getNextUIState(1);
				this.oRouter.navTo("Detail", {
					layout: oNextUIState.layout,
					ReqNo: ReqNo
				});
			}.bind(this));
		},
		onCreateCertificatePressed: function (oEvent) {
			this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", true);
			this.getOwnerComponent().getHelper().then(function (oHelper) {
				var oNextUIState = oHelper.getNextUIState(1);
				this.oRouter.navTo("Create", {
					layout: oNextUIState.layout
				});
			}.bind(this));
		}


	});
});
