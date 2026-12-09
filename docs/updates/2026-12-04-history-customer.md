# December 4, 2026 — edit Discord IDs in Order History

Open an Order History card and choose **Edit customer** to enter a Discord user ID or mention. Saving links the selected order to that Discord identity. When the order only had a text name, that name becomes its saved name if the field is left blank. The order stays in History.

Use the Discord ID filter to find missing IDs or IDs repeated across orders. Repeated IDs can include legitimate repeat customers. When a missing ID is added, exact copies with the same customer, items, and recorded timestamp receive the ID too. Orders already linked to an ID and orders without a matching timestamp are left alone.

Published to GitHub Pages. [Deployment](https://github.com/IamJericho/Blacksmith_calculator/actions/runs/47429245052)

## Dark-mode dropdown

Order-page dropdowns now show a single arrow in dark mode. Forced-colors mode uses the native control. Published to GitHub Pages. [Deployment](https://github.com/IamJericho/Blacksmith_calculator/actions/runs/47429732706)

## Link orders by name

In Edit customer, select the option to link other orders with the same customer name after verifying they belong to that Discord user. This is also available on linked orders with a saved name. The option applies to records that still lack a Discord ID. Published to GitHub Pages. [Deployment](https://github.com/IamJericho/Blacksmith_calculator/actions/runs/47430535457)

## Reuse an ID from Order History

Edit customer suggests a Discord ID when exactly one known ID has the same customer name. Verify the suggestion before saving. If there is no match or multiple IDs match, enter the correct ID or mention. Linking other orders requires an ID. Published to GitHub Pages. [Deployment](https://github.com/IamJericho/Blacksmith_calculator/actions/runs/47432873942)

## Matching in both directions

Edit customer looks at both the original and saved customer names to find a matching ID in Orders or History. An ID-only order can suggest a saved name from another order with that same ID. Suggestions appear when the matching records agree. Verify them before saving. Published to GitHub Pages. [Deployment](https://github.com/IamJericho/Blacksmith_calculator/actions/runs/47488568648)
