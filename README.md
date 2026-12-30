# Tomas Rover App

A landlord app for properties, tenants, vendors and items (appliances, paint colors and so on).

- The app is a plain web page, hosted by GitHub Pages.
- The records stay in the Google Sheet. Photos and files stay in a Drive folder next to it.
- `apps-script/Code.gs` runs inside the sheet and connects the two. It asks for a passcode before it sends or changes anything.

Never put tenant details, the passcode or files from Drive in this repository.

## Connect the sheet (once)

1. Open the sheet, then **Extensions > Apps Script**. Replace everything in `Code.gs` with `apps-script/Code.gs` from here, and save.
2. Go back to the sheet and reload the page. Choose **Landlord app > Set passcode**. Google asks for permission the first time. Allow it, then choose **Set passcode** again if the box did not open.
3. In Apps Script, choose **Deploy > New deployment**, type **Web app**, run as **Me**, access **Anyone**. Copy the address that ends in `/exec`.
4. Put the address in `config.js`, or type it on the sign-in screen of each device.

"Anyone" lets your phone reach the script without a Google sign-in. The passcode protects the records: eight wrong tries lock sign-in for 15 minutes, and changing the passcode signs out every device.

## Items, invoices and extra warranties

- Each item can hold its order and invoice numbers, total paid, delivery date and the invoice itself.
- Warranties you bought go on the Extra Warranties tab, one row each, linked to the item by its Item ID. The app copies the item's name, property and unit onto the row.
- If you type a warranty into the sheet, fill in Item and Property. The app adds the Item ID when only one item matches.

## Reach

Reach emails or texts everyone, a property, a unit, or one person.

- Emails go out from the Google account that owns the script, and replies come back to it. Each send is listed on the Messages tab.
- Texts open in your phone's own messages app, so they come from your number. The app does not record them.
- The first time, Google asks for permission to send email. In the sheet, choose **Landlord app > Turn on email**.

## Working in the sheet

- You can type rows straight into the sheet. The app fills in the ID.
- Property and Vendor cells must match the name on the Properties or Vendors tab. Renaming one in the app updates its tenants and items. Renaming it in the sheet does not.
- You can move columns and add your own. Keep the existing heading names as they are.
- The app fills in the Items column on the Properties tab.

## Changing the app

Edit the files and push to `main`. If `Code.gs` changes, paste it into Apps Script again and use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

The font is Hanken Grotesk, under the SIL Open Font License (`fonts/LICENSE`).

When you change `app.js`, `app.css`, `config.js` or `demo.js`, raise the `?v=` number in `index.html` so phones load the new version.
